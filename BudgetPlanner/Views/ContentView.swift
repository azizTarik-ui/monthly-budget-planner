import SwiftUI

struct ContentView: View {
    var body: some View {
        TabView {
            BudgetView()
                .tabItem { Label("Budget", systemImage: "dollarsign.circle") }
            DealsView()
                .tabItem { Label("Flyers", systemImage: "tag") }
        }
    }
}
