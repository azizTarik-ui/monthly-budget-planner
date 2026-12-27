// swift-tools-version:5.9
// Lets the app's core logic be tested on a Mac with `swift test`.
import PackageDescription

let package = Package(
    name: "BudgetCore",
    platforms: [.macOS(.v13), .iOS(.v17)],
    targets: [
        .target(name: "BudgetCore", path: "BudgetPlanner/Core"),
        .testTarget(name: "BudgetCoreTests", dependencies: ["BudgetCore"], path: "Tests/BudgetCoreTests"),
    ]
)
