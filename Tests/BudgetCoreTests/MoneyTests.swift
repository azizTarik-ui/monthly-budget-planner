import XCTest
@testable import BudgetCore

final class MoneyTests: XCTestCase {
    func testFormatsDollars() {
        XCTAssertEqual(Money.text(12.5), "$12.50")
    }
}
