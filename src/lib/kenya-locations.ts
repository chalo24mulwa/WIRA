// Structured Kenyan location hierarchy used to seed County/Town rows.
// Towns are the ones named explicitly in the product spec, plus one
// representative town per remaining county so every county has coverage.
// Admins can add further towns/neighbourhoods later via the admin UI.

export interface KenyaTownSeed {
  name: string;
}

export interface KenyaCountySeed {
  name: string;
  towns: KenyaTownSeed[];
}

export const KENYA_LOCATIONS: KenyaCountySeed[] = [
  { name: "Nairobi", towns: [{ name: "Nairobi" }, { name: "Karen" }] },
  { name: "Mombasa", towns: [{ name: "Mombasa" }] },
  { name: "Kisumu", towns: [{ name: "Kisumu" }] },
  { name: "Nakuru", towns: [{ name: "Nakuru" }, { name: "Naivasha" }] },
  { name: "Uasin Gishu", towns: [{ name: "Eldoret" }] },
  {
    name: "Kiambu",
    towns: [{ name: "Thika" }, { name: "Ruiru" }, { name: "Kiambu" }],
  },
  {
    name: "Machakos",
    towns: [{ name: "Machakos" }, { name: "Athi River" }, { name: "Mlolongo" }],
  },
  {
    name: "Kajiado",
    towns: [
      { name: "Kitengela" },
      { name: "Ngong" },
      { name: "Rongai" },
      { name: "Kajiado" },
    ],
  },
  { name: "Nyeri", towns: [{ name: "Nyeri" }] },
  { name: "Meru", towns: [{ name: "Meru" }] },
  { name: "Laikipia", towns: [{ name: "Nanyuki" }] },
  { name: "Embu", towns: [{ name: "Embu" }] },
  { name: "Kirinyaga", towns: [{ name: "Kerugoya" }] },
  { name: "Kakamega", towns: [{ name: "Kakamega" }] },
  { name: "Bungoma", towns: [{ name: "Bungoma" }, { name: "Webuye" }] },
  { name: "Kisii", towns: [{ name: "Kisii" }] },
  { name: "Nyamira", towns: [{ name: "Nyamira" }] },
  { name: "Homa Bay", towns: [{ name: "Homa Bay" }] },
  { name: "Migori", towns: [{ name: "Migori" }] },
  { name: "Siaya", towns: [{ name: "Siaya" }] },
  { name: "Busia", towns: [{ name: "Busia" }] },
  { name: "Vihiga", towns: [{ name: "Vihiga" }] },
  { name: "Trans Nzoia", towns: [{ name: "Kitale" }] },
  { name: "Kilifi", towns: [{ name: "Malindi" }, { name: "Kilifi" }] },
  { name: "Kwale", towns: [{ name: "Diani" }, { name: "Ukunda" }] },
  { name: "Lamu", towns: [{ name: "Lamu" }] },
  { name: "Garissa", towns: [{ name: "Garissa" }] },
  { name: "Isiolo", towns: [{ name: "Isiolo" }] },
  { name: "Marsabit", towns: [{ name: "Marsabit" }] },
  { name: "Wajir", towns: [{ name: "Wajir" }] },
  { name: "Mandera", towns: [{ name: "Mandera" }] },
  { name: "Turkana", towns: [{ name: "Lodwar" }] },
  { name: "West Pokot", towns: [{ name: "Kapenguria" }] },
  { name: "Narok", towns: [{ name: "Narok" }] },
  { name: "Bomet", towns: [{ name: "Bomet" }] },
  { name: "Kericho", towns: [{ name: "Kericho" }] },
  { name: "Taita-Taveta", towns: [{ name: "Voi" }, { name: "Taveta" }] },
  { name: "Tana River", towns: [{ name: "Hola" }] },
  { name: "Tharaka-Nithi", towns: [{ name: "Chuka" }] },
  { name: "Kitui", towns: [{ name: "Kitui" }] },
  { name: "Makueni", towns: [{ name: "Wote" }] },
  { name: "Nyandarua", towns: [{ name: "Ol Kalou" }] },
  { name: "Murang'a", towns: [{ name: "Murang'a" }] },
  { name: "Samburu", towns: [{ name: "Maralal" }] },
  { name: "Elgeyo-Marakwet", towns: [{ name: "Iten" }] },
  { name: "Nandi", towns: [{ name: "Kapsabet" }] },
  { name: "Baringo", towns: [{ name: "Kabarnet" }] },
];
