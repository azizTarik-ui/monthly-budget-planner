import SwiftUI

/// Holds the app's data and saves it to a file on the phone.
final class AppStore: ObservableObject {
    @Published var data: AppData {
        didSet { save() }
    }

    private static let file = URL.documentsDirectory.appending(path: "budget.json")

    init() {
        guard let bytes = try? Data(contentsOf: Self.file) else {
            data = AppData()
            return
        }
        do {
            data = try JSONDecoder().decode(AppData.self, from: bytes)
        } catch {
            // Keep the unreadable file so it is not overwritten by the next save.
            let backup = Self.file.appendingPathExtension("unreadable")
            try? FileManager.default.removeItem(at: backup)
            try? FileManager.default.moveItem(at: Self.file, to: backup)
            data = AppData()
        }
    }

    private func save() {
        do {
            try JSONEncoder().encode(data).write(to: Self.file, options: .atomic)
        } catch {
            print("Could not save: \(error)")
        }
    }
}
