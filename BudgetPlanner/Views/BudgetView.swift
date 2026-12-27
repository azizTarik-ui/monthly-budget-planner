import SwiftUI

struct BudgetView: View {
    @EnvironmentObject private var store: AppStore
    @State private var addingExpense = false

    var body: some View {
        let summary = BudgetSummary(data: store.data, today: .now)
        NavigationStack {
            Form {
                Section("This month") {
                    AmountField("Total budget", amount: $store.data.monthlyBudget)
                    AmountField("Of which restaurants", amount: $store.data.diningBudget)
                }
                Section("Groceries") {
                    LabeledContent("Spent", value: Money.text(summary.grocerySpent))
                    LabeledContent("Left", value: Money.text(summary.groceryLeft))
                        .foregroundStyle(summary.groceryLeft < 0 ? .red : .primary)
                    LabeledContent("Limit for the next 7 days", value: Money.text(summary.weeklyLimit))
                }
                Section("Restaurants") {
                    LabeledContent("Spent", value: Money.text(summary.diningSpent))
                    LabeledContent("Left", value: Money.text(summary.diningLeft))
                        .foregroundStyle(summary.diningLeft < 0 ? .red : .primary)
                }
                Section("Expenses") {
                    ForEach(store.data.expenses.sorted { $0.date > $1.date }) { expense in
                        LabeledContent {
                            Text(Money.text(expense.amount))
                        } label: {
                            Text(expense.note.isEmpty ? expense.kind.rawValue : expense.note)
                            Text(expense.date, style: .date)
                        }
                    }
                    .onDelete { offsets in
                        let shown = store.data.expenses.sorted { $0.date > $1.date }
                        let ids = Set(offsets.map { shown[$0].id })
                        store.data.expenses.removeAll { ids.contains($0.id) }
                    }
                    Button("Add expense") { addingExpense = true }
                }
            }
            .navigationTitle("Budget")
            .scrollDismissesKeyboard(.immediately)
            .sheet(isPresented: $addingExpense) { AddExpenseView() }
        }
    }
}

/// A labelled money entry that is blank while the value is zero.
struct AmountField: View {
    let title: String
    @Binding var amount: Double

    init(_ title: String, amount: Binding<Double>) {
        self.title = title
        _amount = amount
    }

    var body: some View {
        LabeledContent(title) {
            TextField("0.00", value: Binding<Double?>(
                get: { amount == 0 ? nil : amount },
                set: { amount = max(0, $0 ?? 0) }
            ), format: .number)
            .keyboardType(.decimalPad)
            .multilineTextAlignment(.trailing)
        }
    }
}

private struct AddExpenseView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.dismiss) private var dismiss
    @State private var expense = Expense(date: .now, amount: 0, kind: .groceries)

    var body: some View {
        NavigationStack {
            Form {
                AmountField("Amount", amount: $expense.amount)
                Picker("Type", selection: $expense.kind) {
                    ForEach(Expense.Kind.allCases, id: \.self) { Text($0.rawValue) }
                }
                DatePicker("Date", selection: $expense.date, displayedComponents: .date)
                TextField("Note (optional)", text: $expense.note)
            }
            .navigationTitle("Add expense")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        store.data.expenses.append(expense)
                        dismiss()
                    }
                    .disabled(expense.amount <= 0)
                }
            }
        }
    }
}
