// Structured Kenyan location hierarchy used to seed County/Town rows.
// Towns are the ones named explicitly in the product spec, plus one
// representative town per remaining county so every county has coverage.
// Neighbourhoods are only listed for the major urban towns where they are
// well-documented and widely known — admins add the rest later via the
// admin UI rather than this file guessing at neighbourhood names.

export interface KenyaNeighbourhoodSeed {
  name: string;
}

export interface KenyaTownSeed {
  name: string;
  neighbourhoods?: KenyaNeighbourhoodSeed[];
  // Only set where the town-to-constituency mapping is a well-known public
  // fact (an exact or near-exact name match, or the constituency's own
  // commonly-cited seat town) — left unset wherever a town could plausibly
  // sit in more than one constituency, rather than guessing. Admins fill the
  // rest in via the admin UI.
  constituencyName?: string;
}

export interface KenyaCountySeed {
  name: string;
  towns: KenyaTownSeed[];
}

export const KENYA_LOCATIONS: KenyaCountySeed[] = [
  {
    name: "Nairobi",
    towns: [
      {
        name: "Nairobi",
        constituencyName: "Starehe",
        neighbourhoods: [
          { name: "Westlands" },
          { name: "Kilimani" },
          { name: "Kileleshwa" },
          { name: "Lavington" },
          { name: "Eastleigh" },
          { name: "South B" },
          { name: "South C" },
          { name: "Langata" },
          { name: "Embakasi" },
          { name: "Kasarani" },
          { name: "Parklands" },
          { name: "Upper Hill" },
          { name: "Runda" },
          { name: "Gigiri" },
          { name: "Muthaiga" },
          { name: "Kawangware" },
          { name: "Dagoretti" },
          { name: "Umoja" },
          { name: "Buruburu" },
          { name: "Donholm" },
          { name: "Kibera" },
          { name: "Mathare" },
          { name: "Ngara" },
          { name: "Hurlingham" },
          { name: "Nairobi Central (CBD)" },
        ],
      },
      { name: "Karen", constituencyName: "Lang'ata" },
    ],
  },
  {
    name: "Mombasa",
    towns: [
      {
        name: "Mombasa",
        constituencyName: "Mvita",
        neighbourhoods: [
          { name: "Nyali" },
          { name: "Bamburi" },
          { name: "Kisauni" },
          { name: "Likoni" },
          { name: "Tudor" },
          { name: "Old Town (Mvita)" },
          { name: "Changamwe" },
          { name: "Shanzu" },
        ],
      },
    ],
  },
  {
    name: "Kisumu",
    towns: [
      {
        name: "Kisumu",
        constituencyName: "Kisumu Central",
        neighbourhoods: [
          { name: "Milimani" },
          { name: "Mamboleo" },
          { name: "Nyalenda" },
          { name: "Kondele" },
          { name: "Manyatta" },
          { name: "Kibuye" },
        ],
      },
    ],
  },
  {
    name: "Nakuru",
    towns: [
      {
        name: "Nakuru",
        neighbourhoods: [
          { name: "Milimani" },
          { name: "Lanet" },
          { name: "Kaptembwo" },
          { name: "Section 58" },
          { name: "Shabab" },
          { name: "Bondeni" },
        ],
      },
      {
        name: "Naivasha",
        constituencyName: "Naivasha",
        neighbourhoods: [{ name: "Karagita" }, { name: "Kihoto" }, { name: "Section 6" }],
      },
    ],
  },
  {
    name: "Uasin Gishu",
    towns: [
      {
        name: "Eldoret",
        neighbourhoods: [
          { name: "Kapsoya" },
          { name: "Langas" },
          { name: "Huruma" },
          { name: "Elgon View" },
          { name: "Pioneer" },
          { name: "West Indies" },
        ],
      },
    ],
  },
  {
    name: "Kiambu",
    towns: [
      {
        name: "Thika",
        constituencyName: "Thika Town",
        neighbourhoods: [{ name: "Makongeni" }, { name: "Kiganjo" }, { name: "Section 9" }, { name: "Landless" }],
      },
      {
        name: "Ruiru",
        constituencyName: "Ruiru",
        neighbourhoods: [{ name: "Kimbo" }, { name: "Membley" }, { name: "Gatongora" }],
      },
      { name: "Kiambu", constituencyName: "Kiambu" },
    ],
  },
  {
    name: "Machakos",
    towns: [
      { name: "Machakos", constituencyName: "Machakos Town" },
      { name: "Athi River", constituencyName: "Mavoko" },
      { name: "Mlolongo", constituencyName: "Mavoko" },
    ],
  },
  {
    name: "Kajiado",
    towns: [
      {
        name: "Kitengela",
        constituencyName: "Kajiado East",
        neighbourhoods: [{ name: "Acacia" }, { name: "Noonkopir" }, { name: "Milimani" }],
      },
      { name: "Ngong", constituencyName: "Kajiado North" },
      { name: "Rongai" },
      { name: "Kajiado", constituencyName: "Kajiado Central" },
    ],
  },
  { name: "Nyeri", towns: [{ name: "Nyeri", constituencyName: "Nyeri Town" }] },
  { name: "Meru", towns: [{ name: "Meru", constituencyName: "Central Imenti" }] },
  { name: "Laikipia", towns: [{ name: "Nanyuki", constituencyName: "Laikipia East" }] },
  { name: "Embu", towns: [{ name: "Embu", constituencyName: "Manyatta" }] },
  { name: "Kirinyaga", towns: [{ name: "Kerugoya", constituencyName: "Kirinyaga Central" }] },
  { name: "Kakamega", towns: [{ name: "Kakamega", constituencyName: "Lurambi" }] },
  { name: "Bungoma", towns: [{ name: "Bungoma", constituencyName: "Kanduyi" }, { name: "Webuye" }] },
  { name: "Kisii", towns: [{ name: "Kisii" }] },
  { name: "Nyamira", towns: [{ name: "Nyamira" }] },
  { name: "Homa Bay", towns: [{ name: "Homa Bay", constituencyName: "Homa Bay Town" }] },
  { name: "Migori", towns: [{ name: "Migori" }] },
  { name: "Siaya", towns: [{ name: "Siaya" }] },
  { name: "Busia", towns: [{ name: "Busia" }] },
  { name: "Vihiga", towns: [{ name: "Vihiga", constituencyName: "Vihiga" }] },
  { name: "Trans Nzoia", towns: [{ name: "Kitale", constituencyName: "Saboti" }] },
  {
    name: "Kilifi",
    towns: [{ name: "Malindi", constituencyName: "Malindi" }, { name: "Kilifi" }],
  },
  {
    name: "Kwale",
    towns: [
      { name: "Diani", constituencyName: "Msambweni" },
      { name: "Ukunda", constituencyName: "Msambweni" },
    ],
  },
  { name: "Lamu", towns: [{ name: "Lamu", constituencyName: "Lamu West" }] },
  { name: "Garissa", towns: [{ name: "Garissa", constituencyName: "Garissa Township" }] },
  { name: "Isiolo", towns: [{ name: "Isiolo", constituencyName: "Isiolo North" }] },
  { name: "Marsabit", towns: [{ name: "Marsabit", constituencyName: "Saku" }] },
  { name: "Wajir", towns: [{ name: "Wajir" }] },
  { name: "Mandera", towns: [{ name: "Mandera", constituencyName: "Mandera East" }] },
  { name: "Turkana", towns: [{ name: "Lodwar", constituencyName: "Turkana Central" }] },
  { name: "West Pokot", towns: [{ name: "Kapenguria", constituencyName: "Kapenguria" }] },
  { name: "Narok", towns: [{ name: "Narok", constituencyName: "Narok North" }] },
  { name: "Bomet", towns: [{ name: "Bomet", constituencyName: "Bomet Central" }] },
  { name: "Kericho", towns: [{ name: "Kericho", constituencyName: "Ainamoi" }] },
  {
    name: "Taita-Taveta",
    towns: [
      { name: "Voi", constituencyName: "Voi" },
      { name: "Taveta", constituencyName: "Taveta" },
    ],
  },
  { name: "Tana River", towns: [{ name: "Hola", constituencyName: "Galole" }] },
  { name: "Tharaka-Nithi", towns: [{ name: "Chuka", constituencyName: "Chuka/Igambang'ombe" }] },
  { name: "Kitui", towns: [{ name: "Kitui", constituencyName: "Kitui Central" }] },
  { name: "Makueni", towns: [{ name: "Wote" }] },
  { name: "Nyandarua", towns: [{ name: "Ol Kalou", constituencyName: "Ol Kalou" }] },
  { name: "Murang'a", towns: [{ name: "Murang'a", constituencyName: "Kiharu" }] },
  { name: "Samburu", towns: [{ name: "Maralal" }] },
  { name: "Elgeyo-Marakwet", towns: [{ name: "Iten", constituencyName: "Keiyo North" }] },
  { name: "Nandi", towns: [{ name: "Kapsabet", constituencyName: "Emgwen" }] },
  { name: "Baringo", towns: [{ name: "Kabarnet", constituencyName: "Baringo Central" }] },
];

/** All 47 real Kenyan county names, sorted — a drop-in replacement for the old flat KENYAN_COUNTIES list. */
export const KENYA_COUNTY_NAMES: string[] = KENYA_LOCATIONS.map((c) => c.name).sort((a, b) =>
  a.localeCompare(b),
);
