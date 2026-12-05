// swift-tools-version:5.9
// Diet DS for SwiftUI. Add this repository as a package dependency; the sources are in native/swift.
import PackageDescription

let package = Package(
  name: "DietDS",
  platforms: [.iOS(.v16), .macOS(.v13)],
  products: [.library(name: "DietDS", targets: ["DietDS"])],
  targets: [.target(name: "DietDS", path: "native/swift/Sources/DietDS")]
)
