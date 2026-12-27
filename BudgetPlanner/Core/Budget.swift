import Foundation

public struct BudgetSummary: Equatable {
    public let groceryBudget: Double
    public let grocerySpent: Double
    public let diningBudget: Double
    public let diningSpent: Double
    /// Days left in the month, counting today.
    public let daysLeft: Int
    /// What can be spent on groceries over the next seven days (or the rest of the month if shorter).
    public let weeklyLimit: Double

    public var groceryLeft: Double { groceryBudget - grocerySpent }
    public var diningLeft: Double { diningBudget - diningSpent }

    public init(data: AppData, today: Date, calendar: Calendar = .current) {
        let thisMonth = data.expenses.filter {
            calendar.isDate($0.date, equalTo: today, toGranularity: .month)
        }
        func spent(_ kind: Expense.Kind) -> Double {
            thisMonth.filter { $0.kind == kind }.reduce(0) { $0 + $1.amount }
        }
        diningBudget = min(data.diningBudget, data.monthlyBudget)
        groceryBudget = data.monthlyBudget - diningBudget
        grocerySpent = spent(.groceries)
        diningSpent = spent(.dining)

        let daysInMonth = calendar.range(of: .day, in: .month, for: today)?.count ?? 30
        daysLeft = daysInMonth - calendar.component(.day, from: today) + 1
        weeklyLimit = max(0, groceryBudget - grocerySpent) * Double(min(7, daysLeft)) / Double(daysLeft)
    }
}
