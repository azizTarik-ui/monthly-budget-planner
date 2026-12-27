import Foundation

public enum Money {
    public static func text(_ amount: Double) -> String {
        amount.formatted(.currency(code: "CAD").locale(Locale(identifier: "en_CA")))
    }
}
