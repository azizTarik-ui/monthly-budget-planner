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

/// Everything the app saves on the phone.
public struct AppData: Codable, Equatable {
    public var monthlyBudget: Double = 0
    public var diningBudget: Double = 0
    public var expenses: [Expense] = []

    public init() {}
}
