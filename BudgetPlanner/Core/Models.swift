import Foundation

public struct Expense: Identifiable, Codable, Equatable {
    public enum Kind: String, Codable, CaseIterable {
        case groceries = "Groceries"
        case dining = "Restaurants"
    }

    public var id = UUID()
    public var date: Date
    public var amount: Double
    public var kind: Kind
    public var note: String

    public init(date: Date, amount: Double, kind: Kind, note: String = "") {
        self.date = date
        self.amount = amount
        self.kind = kind
        self.note = note
    }
}

public struct Store: Identifiable, Codable, Equatable, Hashable {
    public enum Kind: String, Codable, CaseIterable {
        case grocery = "Grocery chain"
        case local = "Local store"
        case restaurant = "Restaurant"
    }

    public var id = UUID()
    public var name: String
    public var kind: Kind

    public init(name: String, kind: Kind) {
        self.name = name
        self.kind = kind
    }
}

public struct Item: Identifiable, Codable, Equatable {
    public var id = UUID()
    public var name: String
    public var weeklyQuantity: Int

    public init(name: String, weeklyQuantity: Int = 1) {
        self.name = name
        self.weeklyQuantity = weeklyQuantity
    }
}

/// The price of one item at one store. A price with an end date is a flyer deal.
public struct Price: Identifiable, Codable, Equatable {
    public var id = UUID()
    public var itemID: UUID
    public var storeID: UUID
    public var amount: Double
    public var saleEnds: Date?

    public var isDeal: Bool { saleEnds != nil }

    public init(itemID: UUID, storeID: UUID, amount: Double, saleEnds: Date? = nil) {
        self.itemID = itemID
        self.storeID = storeID
        self.amount = amount
        self.saleEnds = saleEnds
    }

    /// A deal counts through the whole of its last day.
    public func isActive(on today: Date, calendar: Calendar = .current) -> Bool {
        guard let saleEnds else { return true }
        return calendar.startOfDay(for: today) <= calendar.startOfDay(for: saleEnds)
    }
}

/// Everything the app saves on the phone.
public struct AppData: Codable, Equatable {
    public var monthlyBudget: Double = 0
    public var diningBudget: Double = 0
    public var expenses: [Expense] = []
    public var stores: [Store] = ["Walmart", "Sobeys", "Dominion", "No Frills"]
        .map { Store(name: $0, kind: .grocery) }
    public var items: [Item] = []
    public var prices: [Price] = []

    public init() {}

    /// Saves a price, reusing an item with the same name. It replaces the earlier
    /// price of the same sort (regular or deal) for that item and store.
    public mutating func addPrice(itemName: String, storeID: UUID, amount: Double, saleEnds: Date?) {
        let name = itemName.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !name.isEmpty, amount > 0 else { return }
        let item: Item
        if let existing = items.first(where: { $0.name.caseInsensitiveCompare(name) == .orderedSame }) {
            item = existing
        } else {
            item = Item(name: name)
            items.append(item)
        }
        prices.removeAll {
            $0.itemID == item.id && $0.storeID == storeID && $0.isDeal == (saleEnds != nil)
        }
        prices.append(Price(itemID: item.id, storeID: storeID, amount: amount, saleEnds: saleEnds))
    }

    public mutating func removeStore(_ id: UUID) {
        stores.removeAll { $0.id == id }
        prices.removeAll { $0.storeID == id }
    }
}
