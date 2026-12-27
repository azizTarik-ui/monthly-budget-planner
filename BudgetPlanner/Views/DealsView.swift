import SwiftUI

struct DealsView: View {
    @EnvironmentObject private var store: AppStore
    @State private var addingPrice = false
    @State private var addingStore = false

    var body: some View {
        NavigationStack {
            List {
                ForEach(store.data.stores) { shop in
                    NavigationLink {
                        StorePricesView(shop: shop)
                    } label: {
                        let deals = store.data.prices.filter {
                            $0.storeID == shop.id && $0.isDeal && $0.isActive(on: .now)
                        }.count
                        LabeledContent {
                            Text(deals == 0 ? "" : deals == 1 ? "1 deal" : "\(deals) deals")
                        } label: {
                            Text(shop.name)
                            Text(shop.kind.rawValue)
                        }
                    }
                }
                .onDelete { offsets in
                    offsets.map { store.data.stores[$0].id }.forEach { store.data.removeStore($0) }
                }
                Button("Add a local store or restaurant") { addingStore = true }
            }
            .navigationTitle("Flyers")
            .toolbar {
                Button("Add price", systemImage: "plus") { addingPrice = true }
                    .disabled(store.data.stores.isEmpty)
            }
            .sheet(isPresented: $addingPrice) { AddPriceView() }
            .sheet(isPresented: $addingStore) { AddStoreView() }
        }
    }
}

private struct StorePricesView: View {
    @EnvironmentObject private var store: AppStore
    let shop: Store
    @State private var addingPrice = false

    private var prices: [Price] {
        store.data.prices.filter { $0.storeID == shop.id && $0.isActive(on: .now) }
    }

    var body: some View {
        List {
            section("This week's deals", prices.filter(\.isDeal))
            section("Regular prices", prices.filter { !$0.isDeal })
        }
        .navigationTitle(shop.name)
        .toolbar {
            Button("Add price", systemImage: "plus") { addingPrice = true }
        }
        .sheet(isPresented: $addingPrice) { AddPriceView(storeID: shop.id) }
    }

    private func section(_ title: String, _ rows: [Price]) -> some View {
        Section(title) {
            if rows.isEmpty {
                Text("None yet").foregroundStyle(.secondary)
            }
            ForEach(rows) { price in
                LabeledContent {
                    Text(Money.text(price.amount))
                } label: {
                    Text(store.data.items.first { $0.id == price.itemID }?.name ?? "")
                    if let ends = price.saleEnds {
                        Text("Until \(ends.formatted(date: .abbreviated, time: .omitted))")
                    }
                }
            }
            .onDelete { offsets in
                let ids = Set(offsets.map { rows[$0].id })
                store.data.prices.removeAll { ids.contains($0.id) }
            }
        }
    }
}

private struct AddPriceView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.dismiss) private var dismiss
    @State var storeID: UUID?
    @State private var itemName = ""
    @State private var amount = 0.0
    @State private var isDeal = true
    @State private var saleEnds = Calendar.current.date(byAdding: .day, value: 6, to: .now) ?? .now

    var body: some View {
        NavigationStack {
            Form {
                TextField("Item, e.g. Milk 2 L", text: $itemName)
                Picker("Store", selection: $storeID) {
                    ForEach(store.data.stores) { Text($0.name).tag(Optional($0.id)) }
                }
                AmountField("Price", amount: $amount)
                Toggle("Flyer deal", isOn: $isDeal)
                if isDeal {
                    DatePicker("Deal ends", selection: $saleEnds, in: Date.now..., displayedComponents: .date)
                }
            }
            .navigationTitle("Add price")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        guard let storeID else { return }
                        store.data.addPrice(itemName: itemName, storeID: storeID,
                                            amount: amount, saleEnds: isDeal ? saleEnds : nil)
                        dismiss()
                    }
                    .disabled(storeID == nil || amount <= 0
                              || itemName.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear { storeID = storeID ?? store.data.stores.first?.id }
        }
    }
}

private struct AddStoreView: View {
    @EnvironmentObject private var store: AppStore
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var kind = Store.Kind.local

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name)
                Picker("Type", selection: $kind) {
                    ForEach(Store.Kind.allCases, id: \.self) { Text($0.rawValue) }
                }
            }
            .navigationTitle("Add store")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        store.data.stores.append(Store(name: name.trimmingCharacters(in: .whitespaces), kind: kind))
                        dismiss()
                    }
                    .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
    }
}
