"use client"

import { useState } from "react"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface AppSettings {
  defaultCurrency: string
  incomeCategories: string[]
  expenseCategories: string[]
  paymentTypes: string[]
}

interface SettingsViewProps {
  settings: AppSettings
  onBack: () => void
  onUpdate: (settings: AppSettings) => void
}

const currencies = ["SGD", "USD", "EUR", "GBP", "JPY", "CNY", "INR", "MYR"]

export function SettingsView({ settings, onBack, onUpdate }: SettingsViewProps) {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings)
  const [newExpenseCategory, setNewExpenseCategory] = useState("")
  const [newIncomeCategory, setNewIncomeCategory] = useState("")
  const [newPaymentType, setNewPaymentType] = useState("")

  const updateDefaultCurrency = (currency: string) => {
    const updated = { ...localSettings, defaultCurrency: currency }
    setLocalSettings(updated)
    onUpdate(updated)
  }

  const addExpenseCategory = () => {
    if (!newExpenseCategory.trim()) return

    const updated = {
      ...localSettings,
      expenseCategories: [...localSettings.expenseCategories, newExpenseCategory.trim()],
    }
    setLocalSettings(updated)
    onUpdate(updated)
    setNewExpenseCategory("")
  }

  const removeExpenseCategory = (category: string) => {
    const updated = {
      ...localSettings,
      expenseCategories: localSettings.expenseCategories.filter((c) => c !== category),
    }
    setLocalSettings(updated)
    onUpdate(updated)
  }

  const addIncomeCategory = () => {
    if (!newIncomeCategory.trim()) return

    const updated = {
      ...localSettings,
      incomeCategories: [...localSettings.incomeCategories, newIncomeCategory.trim()],
    }
    setLocalSettings(updated)
    onUpdate(updated)
    setNewIncomeCategory("")
  }

  const removeIncomeCategory = (category: string) => {
    const updated = {
      ...localSettings,
      incomeCategories: localSettings.incomeCategories.filter((c) => c !== category),
    }
    setLocalSettings(updated)
    onUpdate(updated)
  }

  const addPaymentType = () => {
    if (!newPaymentType.trim()) return

    const updated = {
      ...localSettings,
      paymentTypes: [...localSettings.paymentTypes, newPaymentType.trim()],
    }
    setLocalSettings(updated)
    onUpdate(updated)
    setNewPaymentType("")
  }

  const removePaymentType = (type: string) => {
    const updated = {
      ...localSettings,
      paymentTypes: localSettings.paymentTypes.filter((t) => t !== type),
    }
    setLocalSettings(updated)
    onUpdate(updated)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold text-gray-900">Settings</h1>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Default Currency</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={localSettings.defaultCurrency} onValueChange={updateDefaultCurrency}>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Income Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  {localSettings.incomeCategories.map((category) => (
                    <div key={category} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span>{category}</span>
                      <Button variant="ghost" size="sm" onClick={() => removeIncomeCategory(category)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={newIncomeCategory}
                    onChange={(e) => setNewIncomeCategory(e.target.value)}
                    placeholder="Add new income category"
                    onKeyPress={(e) => e.key === "Enter" && addIncomeCategory()}
                  />
                  <Button onClick={addIncomeCategory}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Expense Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  {localSettings.expenseCategories.map((category) => (
                    <div key={category} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span>{category}</span>
                      <Button variant="ghost" size="sm" onClick={() => removeExpenseCategory(category)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={newExpenseCategory}
                    onChange={(e) => setNewExpenseCategory(e.target.value)}
                    placeholder="Add new category"
                    onKeyPress={(e) => e.key === "Enter" && addExpenseCategory()}
                  />
                  <Button onClick={addExpenseCategory}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  {localSettings.paymentTypes.map((type) => (
                    <div key={type} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span>{type}</span>
                      <Button variant="ghost" size="sm" onClick={() => removePaymentType(type)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={newPaymentType}
                    onChange={(e) => setNewPaymentType(e.target.value)}
                    placeholder="Add new payment type"
                    onKeyPress={(e) => e.key === "Enter" && addPaymentType()}
                  />
                  <Button onClick={addPaymentType}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
