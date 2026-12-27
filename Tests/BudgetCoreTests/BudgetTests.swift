import XCTest
@testable import BudgetCore

final class BudgetTests: XCTestCase {
    var calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "UTC")!
        return c
    }()

    func day(_ month: Int, _ day: Int) -> Date {
        calendar.date(from: DateComponents(year: 2027, month: month, day: day))!
    }

    func testSplitsBudgetAndCountsOnlyThisMonth() {
        var data = AppData()
        data.monthlyBudget = 600
        data.diningBudget = 100
        data.expenses = [
            Expense(date: day(4, 2), amount: 80, kind: .groceries),
            Expense(date: day(4, 3), amount: 30, kind: .dining),
            Expense(date: day(3, 30), amount: 999, kind: .groceries),
        ]
        let summary = BudgetSummary(data: data, today: day(4, 17), calendar: calendar)
        XCTAssertEqual(summary.groceryLeft, 420)
        XCTAssertEqual(summary.diningLeft, 70)
        XCTAssertEqual(summary.daysLeft, 14)
        XCTAssertEqual(summary.weeklyLimit, 210, accuracy: 0.001)
    }

    func testLastDaysAllowAllThatIsLeft() {
        var data = AppData()
        data.monthlyBudget = 300
        let summary = BudgetSummary(data: data, today: day(4, 28), calendar: calendar)
        XCTAssertEqual(summary.weeklyLimit, 300, accuracy: 0.001)
    }

    func testOverspendingGivesZeroWeeklyLimit() {
        var data = AppData()
        data.monthlyBudget = 100
        data.expenses = [Expense(date: day(4, 1), amount: 150, kind: .groceries)]
        let summary = BudgetSummary(data: data, today: day(4, 10), calendar: calendar)
        XCTAssertEqual(summary.weeklyLimit, 0)
        XCTAssertEqual(summary.groceryLeft, -50)
    }
}
