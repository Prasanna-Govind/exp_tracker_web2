"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Plus, DollarSign, Trash2, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Folder {
  id: string
  name: string
  currency: string
  startDate: string
  endDate: string
  isMonthly: boolean
  createdAt: string
}

interface Entry {
  id: string
  date: string
  type: "income" | "expense"
  category: string
  paymentType?: string
  description: string
  amount: number
}

interface AppSettings {
  defaultCurrency: string
  incomeCategories: string[]
  expenseCategories: string[]
  paymentTypes: string[]
}

interface FolderViewProps {
  folder: Folder
  settings: AppSettings
  onBack: () => void
}

export function FolderView({ folder, settings, onBack }: FolderViewProps) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [showAddEntry, setShowAddEntry] = useState(false)
  const [newEntry, setNewEntry] = useState({
    type: "expense" as "income" | "expense",
    category: "",
    paymentType: "",
    description: "",
    amount: "",
  })
  const [activeTab, setActiveTab] = useState("calendar")

  useEffect(() => {
    loadEntries()
  }, [folder.id])

  const loadEntries = () => {
    const savedEntries = localStorage.getItem(`entries-${folder.id}`)
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries))
    }
  }

  const saveEntries = (newEntries: Entry[]) => {
    localStorage.setItem(`entries-${folder.id}`, JSON.stringify(newEntries))
    setEntries(newEntries)
  }

  const addEntry = () => {
    if (!selectedDate || !newEntry.category || !newEntry.amount) return

    const entry: Entry = {
      id: `entry-${Date.now()}`,
      date: selectedDate,
      type: newEntry.type,
      category: newEntry.category,
      paymentType: newEntry.type === "expense" ? newEntry.paymentType : undefined,
      description: newEntry.description,
      amount: Number.parseFloat(newEntry.amount),
    }

    const updatedEntries = [...entries, entry]
    saveEntries(updatedEntries)

    setShowAddEntry(false)
    setNewEntry({
      type: "expense",
      category: "",
      paymentType: "",
      description: "",
      amount: "",
    })
  }

  const exportToExcel = () => {
    // Sort entries by date
    const sortedEntries = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    // Create CSV content
    const headers = ["Date", "Type", "Category", "Payment Type", "Description", "Amount", "Currency"]
    const csvContent = [
      headers.join(","),
      ...sortedEntries.map((entry) =>
        [
          entry.date,
          entry.type,
          `"${entry.category}"`,
          entry.paymentType || "",
          `"${entry.description.replace(/"/g, '""')}"`,
          entry.amount,
          folder.currency,
        ].join(","),
      ),
    ].join("\n")

    // Add summary at the end
    const totalIncome = getTotalIncome()
    const totalExpense = getTotalExpense()
    const balance = getBalance()

    const summaryContent = [
      "",
      "SUMMARY",
      `Total Income,${totalIncome}`,
      `Total Expense,${totalExpense}`,
      `Balance,${balance}`,
      "",
      "EXPENSE BY CATEGORY",
      ...Object.entries(getExpenseByCategory()).map(([category, amount]) => `"${category}",${amount}`),
      "",
      "EXPENSE BY PAYMENT TYPE",
      ...Object.entries(getExpenseByPaymentType()).map(([type, amount]) => `"${type}",${amount}`),
    ].join("\n")

    const finalContent = csvContent + "\n" + summaryContent

    // Create and download file
    const blob = new Blob([finalContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `${folder.name}_expense_report.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getDaysInRange = () => {
    const start = new Date(folder.startDate)
    const end = new Date(folder.endDate)
    const days = []

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      days.push(new Date(d).toISOString().split("T")[0])
    }

    return days
  }

  const getEntriesForDate = (date: string) => {
    return entries.filter((entry) => entry.date === date)
  }

  const getTotalIncome = () => {
    return entries.filter((entry) => entry.type === "income").reduce((sum, entry) => sum + entry.amount, 0)
  }

  const getTotalExpense = () => {
    return entries.filter((entry) => entry.type === "expense").reduce((sum, entry) => sum + entry.amount, 0)
  }

  const getBalance = () => {
    return getTotalIncome() - getTotalExpense()
  }

  const getDailyBudget = () => {
    const totalIncome = getTotalIncome()
    const daysInMonth = getDaysInRange().length
    return daysInMonth > 0 ? totalIncome / daysInMonth : 0
  }

  const getTodayExpense = () => {
    const today = new Date().toISOString().split("T")[0]
    return entries
      .filter((entry) => entry.type === "expense" && entry.date === today)
      .reduce((sum, entry) => sum + entry.amount, 0)
  }

  const getExpenseByPaymentType = () => {
    const result: Record<string, number> = {}
    settings.paymentTypes.forEach((type) => {
      result[type] = entries
        .filter((entry) => entry.type === "expense" && entry.paymentType === type)
        .reduce((sum, entry) => sum + entry.amount, 0)
    })
    return result
  }

  const getExpenseByCategory = () => {
    const result: Record<string, number> = {}
    settings.expenseCategories.forEach((category) => {
      result[category] = entries
        .filter((entry) => entry.type === "expense" && entry.category === category)
        .reduce((sum, entry) => sum + entry.amount, 0)
    })
    return result
  }

  const days = getDaysInRange()
  const totalIncome = getTotalIncome()
  const totalExpense = getTotalExpense()
  const balance = getBalance()
  const dailyBudget = getDailyBudget()
  const todayExpense = getTodayExpense()
  const expenseByPaymentType = getExpenseByPaymentType()
  const expenseByCategory = getExpenseByCategory()

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">{folder.name}</h1>
            <p className="text-sm text-gray-600">{folder.currency}</p>
            <p className="text-sm font-medium text-green-600">
              Budget: {folder.currency} {totalIncome.toFixed(2)}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={exportToExcel}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="space-y-4">
            <div className="grid grid-cols-7 gap-1 mb-4">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 p-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {days.map((date) => {
                const dayEntries = getEntriesForDate(date)
                const dayTotal = dayEntries
                  .filter((entry) => entry.type === "expense")
                  .reduce((sum, entry) => sum + entry.amount, 0)
                const isSelected = selectedDate === date

                return (
                  <Button
                    key={date}
                    variant={isSelected ? "default" : "ghost"}
                    className={`h-12 p-1 flex flex-col text-xs ${
                      dayEntries.length > 0 ? "border-2 border-blue-200" : ""
                    }`}
                    onClick={() => setSelectedDate(date)}
                  >
                    <span>{new Date(date).getDate()}</span>
                    {dayEntries.length > 0 && <span className="text-xs text-red-600">{dayTotal.toFixed(0)}</span>}
                  </Button>
                )
              })}
            </div>

            {selectedDate && (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg">{new Date(selectedDate).toLocaleDateString()}</CardTitle>
                    <Dialog open={showAddEntry} onOpenChange={setShowAddEntry}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Entry
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Entry</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Type</Label>
                            <Select
                              value={newEntry.type}
                              onValueChange={(value: "income" | "expense") =>
                                setNewEntry((prev) => ({ ...prev, type: value, category: "" }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="income">Income</SelectItem>
                                <SelectItem value="expense">Expense</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label>Category</Label>
                            <Select
                              value={newEntry.category}
                              onValueChange={(value) => setNewEntry((prev) => ({ ...prev, category: value }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                {(newEntry.type === "income"
                                  ? settings.incomeCategories
                                  : settings.expenseCategories
                                ).map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {newEntry.type === "expense" && (
                            <div>
                              <Label>Payment Type</Label>
                              <Select
                                value={newEntry.paymentType}
                                onValueChange={(value) => setNewEntry((prev) => ({ ...prev, paymentType: value }))}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select payment type" />
                                </SelectTrigger>
                                <SelectContent>
                                  {settings.paymentTypes.map((type) => (
                                    <SelectItem key={type} value={type}>
                                      {type}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          <div>
                            <Label>Description</Label>
                            <Textarea
                              value={newEntry.description}
                              onChange={(e) => setNewEntry((prev) => ({ ...prev, description: e.target.value }))}
                              placeholder="Enter description"
                            />
                          </div>

                          <div>
                            <Label>Amount ({folder.currency})</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={newEntry.amount}
                              onChange={(e) => setNewEntry((prev) => ({ ...prev, amount: e.target.value }))}
                              placeholder="0.00"
                            />
                          </div>

                          <Button onClick={addEntry} className="w-full">
                            Add Entry
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {getEntriesForDate(selectedDate).map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <div className="flex-1">
                          <p className="font-medium">{entry.category}</p>
                          <p className="text-sm text-gray-600">{entry.description}</p>
                          {entry.paymentType && <p className="text-xs text-gray-500">{entry.paymentType}</p>}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`font-bold ${entry.type === "income" ? "text-green-600" : "text-red-600"}`}>
                            {entry.type === "income" ? "+" : "-"}
                            {folder.currency} {entry.amount.toFixed(2)}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const updatedEntries = entries.filter((e) => e.id !== entry.id)
                              saveEntries(updatedEntries)
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {getEntriesForDate(selectedDate).length === 0 && (
                      <p className="text-gray-500 text-center py-4">No entries for this date</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <div className="grid grid-cols-7 gap-1 mb-4">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 p-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 mb-4">
              {days.map((date) => {
                const dayEntries = getEntriesForDate(date)
                const dayTotal = dayEntries
                  .filter((entry) => entry.type === "expense")
                  .reduce((sum, entry) => sum + entry.amount, 0)
                const isSelected = selectedDate === date

                return (
                  <Button
                    key={date}
                    variant={isSelected ? "default" : "ghost"}
                    className={`h-12 p-1 flex flex-col text-xs ${
                      dayEntries.length > 0 ? "border-2 border-blue-200" : ""
                    }`}
                    onClick={() => setSelectedDate(date)}
                  >
                    <span>{new Date(date).getDate()}</span>
                    {dayEntries.length > 0 && <span className="text-xs text-red-600">{dayTotal.toFixed(0)}</span>}
                  </Button>
                )
              })}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Income</span>
                  <span className="font-bold text-green-600">
                    {folder.currency} {totalIncome.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Expense</span>
                  <span className="font-bold text-red-600">
                    {folder.currency} {totalExpense.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t pt-2">
                  <span className="font-medium">Balance</span>
                  <span className={`font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {folder.currency} {balance.toFixed(2)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {selectedDate
                    ? `Payment Summary - ${new Date(selectedDate).toLocaleDateString()}`
                    : "Today's Payment Summary"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Daily Budget</span>
                  <span className="font-bold">
                    {folder.currency} {dailyBudget.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{selectedDate ? "Selected Date Expense" : "Today's Expense"}</span>
                  <span className="font-bold text-red-600">
                    {folder.currency}{" "}
                    {selectedDate
                      ? getEntriesForDate(selectedDate)
                          .filter((entry) => entry.type === "expense")
                          .reduce((sum, entry) => sum + entry.amount, 0)
                          .toFixed(2)
                      : todayExpense.toFixed(2)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Expense by Payment Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(expenseByPaymentType).map(([type, amount]) => (
                    <div key={type} className="flex justify-between items-center">
                      <span className="text-gray-600">{type}</span>
                      <span className="font-bold">
                        {folder.currency} {amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expense by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(expenseByCategory).map(([category, amount]) => (
                    <div key={category} className="flex justify-between items-center">
                      <span className="text-gray-600">{category}</span>
                      <span className="font-bold">
                        {folder.currency} {amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
