export const archives = [
    {
        id: "001",
        newspaper: "The Seabrook Chronicle",
        date: "June 12, 1952",
        edition: "Vol. I — No. 001",
        category: "LOCAL NEWS",

        title: "A New Era for the Harbor",

        subtitle: "Local authorities announce an ambitious expansion project.",

        author: "Editorial Staff",

        image: null,

        paragraphs: [
            "The harbor is expected to become one of the most important commercial and tourist destinations in the region.",

            "Local merchants have welcomed the announcement, anticipating a period of prosperity for the entire community."
        ],

        restricted: null
    },

    {
        id: "002",
        newspaper: "The Seabrook Chronicle",
        date: "October 21, 1956",
        edition: "Vol. V — No. 002",
        category: "INVESTIGATION",

        title: "Local Family Reported Missing",

        subtitle: "Authorities refuse to disclose further information.",

        author: "Unknown",

        image: null,

        paragraphs: [
            "A family has been reported missing under circumstances that remain unexplained."
        ],

        restricted: {
            code: "SB-011",

            paragraphs: [
                "According to an unpublished witness statement, an unidentified visitor was seen near the residence.",

                "The original testimony was removed from public records shortly after the investigation began."
            ]
        }
    },

    {
        id: "003",
        newspaper: "The Seabrook Chronicle",
        date: "January 4, 2027",
        edition: "No. 003",
        category: "LOCAL NEWS",

        title: "An Archive That Should Not Exist",

        subtitle: "Unidentified records discovered by independent investigators.",

        author: "Unknown",

        image: null,

        paragraphs: [
            "An unusual digital archive has attracted the attention of a small online community.",

            "Several visitors claim that the documents contain references to events that have not yet taken place."
        ],

        restricted: null,
        visibleAtLowBrightness: {
            label: "???",

            paragraphs: [
                "Life is death",

                // "I have been waiting for you.",

                // "There are things that only exist in the absence of light."
            ]
        }
    }
    
];