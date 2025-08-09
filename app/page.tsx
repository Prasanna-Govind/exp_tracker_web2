"use client"

import { useState, useEffect } from "react"
import { Settings, Trash2, Edit2, FolderPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FolderView } from "./components/folder-view"
import { SettingsView } from "./components/settings-view"

interface Folder {
  id: string
  name: string
  currency: string
  startDate: string
  endDate: string
  isMonthly: boolean
  createdAt: string
}

interface AppSettings {
  defaultCurrency: string
  incomeCategories: string[]
  expenseCategories: string[]
  paymentTypes: string[]
}

const currencies = ["SGD", "USD", "EUR", "GBP", "JPY", "CNY", "INR", "MYR"]

const defaultSettings: AppSettings = {
  defaultCurrency: "SGD",
  incomeCategories: ["Budget", "Adhoc_Topup"],
  expenseCategories: [
    "Grab",
    "Gojek",
    "Transportation",
    "Shopping",
    "Amazon",
    "Lazada",
    "KopiOng",
    "Bakery",
    "Restaurant",
    "Others",
  ],
  paymentTypes: ["Cash", "Card", "UPI"],
}

export default function ExpenseTracker() {
  const [folders, setFolders] = useState<Folder[]>([])
  const [settings, setSettings] = useState<AppSettings>(defaultSettings)
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showCreateFolder, setShowCreateFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [newFolderCurrency, setNewFolderCurrency] = useState("SGD")
  const [newFolderStartDate, setNewFolderStartDate] = useState("")
  const [newFolderEndDate, setNewFolderEndDate] = useState("")
  const [editingFolder, setEditingFolder] = useState<string | null>(null)
  const [editFolderName, setEditFolderName] = useState("")

  useEffect(() => {
    loadData()
    createDefaultMonthlyFolders()
  }, [])

  const loadData = () => {
    const savedFolders = localStorage.getItem("expense-folders")
    const savedSettings = localStorage.getItem("expense-settings")

    if (savedFolders) {
      setFolders(JSON.parse(savedFolders))
    }
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }

  const saveData = (newFolders: Folder[], newSettings?: AppSettings) => {
    localStorage.setItem("expense-folders", JSON.stringify(newFolders))
    if (newSettings) {
      localStorage.setItem("expense-settings", JSON.stringify(newSettings))
    }
  }

  const createDefaultMonthlyFolders = () => {
    const currentDate = new Date()
    const currentMonth = currentDate.getMonth()
    const currentYear = currentDate.getFullYear()

    // Create folders for current month and previous 2 months
    const monthsToCreate = []
    for (let i = 0; i < 3; i++) {
      const date = new Date(currentYear, currentMonth - i, 1)
      const monthName = date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
      const startDate = new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split("T")[0]
      const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split("T")[0]

      monthsToCreate.push({
        id: `month-${date.getFullYear()}-${date.getMonth()}`,
        name: monthName,
        currency: settings.defaultCurrency,
        startDate,
        endDate,
        isMonthly: true,
        createdAt: new Date().toISOString(),
      })
    }

    setFolders((prev) => {
      const existingIds = prev.map((f) => f.id)
      const newFolders = monthsToCreate.filter((f) => !existingIds.includes(f.id))
      const updated = [...prev, ...newFolders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      saveData(updated)
      return updated
    })
  }

  const createFolder = () => {
    if (!newFolderName.trim()) return

    const newFolder: Folder = {
      id: `custom-${Date.now()}`,
      name: newFolderName,
      currency: newFolderCurrency,
      startDate: newFolderStartDate,
      endDate: newFolderEndDate,
      isMonthly: false,
      createdAt: new Date().toISOString(),
    }

    const updatedFolders = [newFolder, ...folders]
    setFolders(updatedFolders)
    saveData(updatedFolders)

    setShowCreateFolder(false)
    setNewFolderName("")
    setNewFolderStartDate("")
    setNewFolderEndDate("")
  }

  const deleteFolder = (folderId: string) => {
    const updatedFolders = folders.filter((f) => f.id !== folderId)
    setFolders(updatedFolders)
    saveData(updatedFolders)

    // Also remove folder entries from localStorage
    localStorage.removeItem(`entries-${folderId}`)
  }

  const renameFolder = (folderId: string) => {
    if (!editFolderName.trim()) return

    const updatedFolders = folders.map((f) => (f.id === folderId ? { ...f, name: editFolderName } : f))
    setFolders(updatedFolders)
    saveData(updatedFolders)
    setEditingFolder(null)
    setEditFolderName("")
  }

  const updateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings)
    saveData(folders, newSettings)
  }

  if (selectedFolder) {
    return <FolderView folder={selectedFolder} settings={settings} onBack={() => setSelectedFolder(null)} />
  }

  if (showSettings) {
    return <SettingsView settings={settings} onBack={() => setShowSettings(false)} onUpdate={updateSettings} />
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Expense Tracker</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}>
              <Settings className="h-4 w-4" />
            </Button>
            <Dialog open={showCreateFolder} onOpenChange={setShowCreateFolder}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <FolderPlus className="h-4 w-4 mr-2" />
                  Add Folder
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Folder</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="folderName">Folder Name</Label>
                    <Input
                      id="folderName"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="Enter folder name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={newFolderCurrency} onValueChange={setNewFolderCurrency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency} value={currency}>
                            {currency}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={newFolderStartDate}
                      onChange={(e) => setNewFolderStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={newFolderEndDate}
                      onChange={(e) => setNewFolderEndDate(e.target.value)}
                    />
                  </div>
                  <Button onClick={createFolder} className="w-full">
                    Create Folder
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="space-y-3">
          {folders.map((folder) => (
            <Card key={folder.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1" onClick={() => setSelectedFolder(folder)}>
                    {editingFolder === folder.id ? (
                      <div className="flex gap-2">
                        <Input
                          value={editFolderName}
                          onChange={(e) => setEditFolderName(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && renameFolder(folder.id)}
                          className="text-sm"
                        />
                        <Button size="sm" onClick={() => renameFolder(folder.id)}>
                          Save
                        </Button>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-semibold text-gray-900">{folder.name}</h3>
                        <p className="text-sm text-gray-600">
                          {folder.currency} • {folder.startDate} to {folder.endDate}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditingFolder(folder.id)
                        setEditFolderName(folder.name)
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteFolder(folder.id)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {folders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No folders created yet</p>
            <Button onClick={() => setShowCreateFolder(true)}>
              <FolderPlus className="h-4 w-4 mr-2" />
              Create Your First Folder
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
