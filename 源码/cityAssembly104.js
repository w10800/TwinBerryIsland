// Civic buildings must register roof slabs before the airspace height
// field is rasterised. The station links to the actual A3 platform.
CityLand104.foundation();
for(const lot of CityLand104.sites){
  const install=({school:School104,hospital:Hospital104,bank:BankHalls104,terminal:BusHall104})[lot.kind];
  install.install(lot)
}
