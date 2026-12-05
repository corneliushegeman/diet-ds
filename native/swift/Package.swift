// swift-tools-version:5.9
import PackageDescription

let package = Package(
  name: "DietDS",
  platforms: [.iOS(.v16), .macOS(.v13)],
  products: [.library(name: "DietDS", targets: ["DietDS"])],
  targets: [.target(name: "DietDS")]
)
