import SwiftUI
import Capacitor
import HealthKit

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        LiftLogViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

// Registers LiftLog's own native plugins with the web app.
class LiftLogViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(HealthPlugin())
        // Swipe from the left edge to go back a page, like in Safari.
        webView?.allowsBackForwardNavigationGestures = true
    }
}

// Reads daily step counts from Apple Health. The web app calls it as
// Capacitor.Plugins.Health (see src/logic/nativeHealth.js).
@objc(HealthPlugin)
public class HealthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HealthPlugin"
    public let jsName = "Health"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestAuthorization", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "dailySteps", returnType: CAPPluginReturnPromise),
    ]

    private let store = HKHealthStore()
    private let stepType = HKQuantityType(.stepCount)

    @objc func isAvailable(_ call: CAPPluginCall) {
        call.resolve(["available": HKHealthStore.isHealthDataAvailable()])
    }

    // Shows Apple's Health permission sheet the first time; later calls
    // return straight away. Apple never tells apps whether read access was
    // granted, so the web app just tries reading afterwards.
    @objc func requestAuthorization(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.reject("Health data is not available on this device")
            return
        }
        store.requestAuthorization(toShare: [], read: [stepType]) { ok, error in
            if let error = error {
                call.reject(error.localizedDescription)
            } else {
                call.resolve(["requested": ok])
            }
        }
    }

    // { from: "2026-08-03", to: "2026-12-18" } -> { steps: { "2026-08-03": 4816, ... } }
    // Days are local calendar days; days with no data are left out.
    @objc func dailySteps(_ call: CAPPluginCall) {
        let fmt = DateFormatter()
        fmt.calendar = Calendar(identifier: .gregorian)
        fmt.locale = Locale(identifier: "en_US_POSIX")
        fmt.timeZone = .current
        fmt.dateFormat = "yyyy-MM-dd"

        let cal = Calendar.current
        let today = cal.startOfDay(for: Date())
        let from = call.getString("from").flatMap { fmt.date(from: $0) }
            ?? cal.date(byAdding: .day, value: -30, to: today)!
        let toDay = call.getString("to").flatMap { fmt.date(from: $0) } ?? today
        let end = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: toDay))!
        let start = cal.startOfDay(for: from)

        let query = HKStatisticsCollectionQuery(
            quantityType: stepType,
            quantitySamplePredicate: HKQuery.predicateForSamples(withStart: start, end: end),
            options: .cumulativeSum,
            anchorDate: start,
            intervalComponents: DateComponents(day: 1)
        )
        query.initialResultsHandler = { _, results, error in
            if let error = error {
                call.reject(error.localizedDescription)
                return
            }
            var steps: [String: Int] = [:]
            results?.enumerateStatistics(from: start, to: end) { stat, _ in
                if let sum = stat.sumQuantity() {
                    let n = Int(sum.doubleValue(for: .count()).rounded())
                    if n > 0 { steps[fmt.string(from: stat.startDate)] = n }
                }
            }
            call.resolve(["steps": steps])
        }
        store.execute(query)
    }
}
