import XCTest
@testable import BudgetCore

final class PriceTests: XCTestCase {
    func testSameItemNameIsReusedAndPriceReplaced() {
        var data = AppData()
        let shop = data.stores[0].id
        data.addPrice(itemName: "Milk", storeID: shop, amount: 6, saleEnds: nil)
        data.addPrice(itemName: " milk ", storeID: shop, amount: 5.5, saleEnds: nil)
        data.addPrice(itemName: "MILK", storeID: shop, amount: 4, saleEnds: .now)
        XCTAssertEqual(data.items.count, 1)
        XCTAssertEqual(data.prices.map(\.amount), [5.5, 4])
    }

    func testDealLastsThroughItsEndDay() {
        let calendar = Calendar.current
        let morning = calendar.startOfDay(for: .now)
        let price = Price(itemID: UUID(), storeID: UUID(), amount: 1, saleEnds: morning)
        XCTAssertTrue(price.isActive(on: morning.addingTimeInterval(20 * 3600)))
        XCTAssertFalse(price.isActive(on: calendar.date(byAdding: .day, value: 1, to: morning)!))
    }

    func testRemovingStoreRemovesItsPrices() {
        var data = AppData()
        let shop = data.stores[0].id
        data.addPrice(itemName: "Eggs", storeID: shop, amount: 4, saleEnds: nil)
        data.removeStore(shop)
        XCTAssertTrue(data.prices.isEmpty)
        XCTAssertEqual(data.stores.count, 3)
    }
}
