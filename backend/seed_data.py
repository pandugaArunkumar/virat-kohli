import json
from pathlib import Path

DATA_UPDATED = "2026-11-04"
SOURCES = {
    "cricinfo": "https://www.espncricinfo.com/cricketers/virat-kohli-253802",
    "wiki": "https://en.wikipedia.org/wiki/Virat_Kohli",
    "wiki_tons": "https://en.wikipedia.org/wiki/List_of_international_cricket_centuries_by_Virat_Kohli",
    "ipl": "https://www.iplt20.com/teams/royal-challengers-bengaluru",
    "ipl26": "https://en.wikipedia.org/wiki/2026_Indian_Premier_League",
    "icc": "https://www.icc-cricket.com",
    "bcci": "https://www.bcci.tv",
    "mcg22": "https://www.espncricinfo.com/series/icc-men-s-t20-world-cup-2022-23-1298134/india-vs-pakistan-16th-match-group-2-1298150/full-scorecard",
}

PROFILE = {
    "id": "virat-kohli", "full_name": "Virat Kohli", "nicknames": ["Cheeku", "King Kohli", "The Chase Master"],
    "born": "1988-11-05", "birthplace": "New Delhi, India", "height": "5 ft 9 in (as published in Jha & Kumar, 2019)",
    "batting": "Right-handed", "bowling": "Right-arm medium", "role": "Top-order batter",
    "jersey": "18 (India ODI & T20I, RCB)", "teams": ["India", "Delhi (2006–present)", "Royal Challengers Bengaluru (2008–present)"],
    "caps": {"Test": 269, "ODI": 175, "T20I": 31},
    "debuts": {"ODI": "18 Aug 2008 vs Sri Lanka, Dambulla", "T20I": "12 Jun 2010 vs Zimbabwe, Harare", "Test": "20 Jun 2011 vs West Indies, Kingston", "IPL": "18 Apr 2008 vs KKR, Bengaluru"},
    "retirements": {"T20I": "29 Jun 2024 — announced after winning the T20 World Cup final", "Test": "12 May 2025 — announced on social media", "ODI": "Active"},
    "data_updated": DATA_UPDATED, "source": SOURCES["wiki"],
}

FORMATS = [
    {"id": "test", "format": "Test", "status": "Retired (12 May 2025)", "matches": 123, "innings": 210, "not_outs": 13, "runs": 9230, "highest": "254*", "average": 46.85, "strike_rate": 55.57, "hundreds": 30, "fifties": 31, "double_hundreds": 7, "triple_hundreds": 0, "fours": 1027, "sixes": 30, "ducks": None, "catches": 121, "balls_bowled": 175, "wickets": 0, "best_bowling": "–", "span": "2011–2025", "source": SOURCES["cricinfo"]},
    {"id": "odi", "format": "ODI", "status": "Active", "matches": 318, "innings": None, "not_outs": None, "runs": 15183, "highest": "183", "average": 59.07, "strike_rate": None, "hundreds": 55, "fifties": 80, "double_hundreds": 0, "triple_hundreds": 0, "fours": None, "sixes": None, "ducks": None, "catches": 172, "balls_bowled": 662, "wickets": 5, "best_bowling": "1/13", "span": "2008–present", "source": SOURCES["cricinfo"]},
    {"id": "t20i", "format": "T20I", "status": "Retired (29 Jun 2024)", "matches": 125, "innings": 117, "not_outs": 31, "runs": 4188, "highest": "122*", "average": 48.69, "strike_rate": 137.04, "hundreds": 1, "fifties": 38, "double_hundreds": 0, "triple_hundreds": 0, "fours": 369, "sixes": 124, "ducks": None, "catches": 54, "balls_bowled": 152, "wickets": 4, "best_bowling": "1/13", "span": "2010–2024", "source": SOURCES["cricinfo"]},
    {"id": "ipl", "format": "IPL", "status": "Active (RCB)", "matches": None, "innings": None, "not_outs": None, "runs": 9336, "highest": "113*", "average": None, "strike_rate": None, "hundreds": 8, "fifties": 63, "double_hundreds": 0, "triple_hundreds": 0, "fours": None, "sixes": None, "ducks": None, "catches": None, "balls_bowled": None, "wickets": None, "best_bowling": None, "span": "2008–present", "note": "Totals = 8,661 runs across 2008–2025 (267 matches) + 675 runs in 2026. 2026 match/ball counts pending verification; fifties/hundreds shown through 2025.", "source": SOURCES["ipl"]},
    {"id": "fc", "format": "First-class", "status": "Active (Delhi)", "matches": 156, "innings": None, "not_outs": None, "runs": 11485, "highest": "254*", "average": 48.05, "strike_rate": None, "hundreds": 37, "fifties": 39, "double_hundreds": None, "triple_hundreds": 0, "fours": None, "sixes": None, "ducks": None, "catches": 152, "balls_bowled": 643, "wickets": 3, "best_bowling": "1/19", "span": "2006–present", "source": SOURCES["wiki"]},
]

CAPTAINCY = [
    {"id": "cap-test", "team": "India — Test", "span": "2014–2022", "matches": 68, "won": 40, "lost": 17, "drawn": 11, "tied_nr": 0, "note": "Most Test wins by an Indian captain. India held the No.1 Test ranking from Oct 2016 to Mar 2020 under him.", "status": "verified"},
    {"id": "cap-odi", "team": "India — ODI", "span": "2013–2021", "matches": 95, "won": 65, "lost": 27, "drawn": 0, "tied_nr": 3, "note": "Led India to the 2017 Champions Trophy final and 2019 World Cup semi-final.", "status": "verified"},
    {"id": "cap-t20i", "team": "India — T20I", "span": "2017–2021", "matches": 50, "won": 30, "lost": 16, "drawn": 0, "tied_nr": 4, "note": "Stepped down as T20I captain after the 2021 T20 World Cup.", "status": "verified"},
    {"id": "cap-rcb", "team": "RCB — IPL", "span": "2011 (part), 2013–2021", "matches": 143, "won": 66, "lost": 70, "drawn": 0, "tied_nr": 7, "note": "Figures as commonly reported; verify against ESPNcricinfo before citing. Led RCB to the 2016 final.", "status": "unverified"},
]

CAPTAINCY_SERIES = [
    {"year": "2014–15", "title": "First series as full-time Test captain, Australia", "detail": "Three centuries in his first three innings as captain; 692 runs in the series."},
    {"year": "2015", "title": "Series win in Sri Lanka", "detail": "India's first Test series win in Sri Lanka since 1993, coming back from 0–1."},
    {"year": "2016–17", "title": "Home season dominance", "detail": "Unbeaten through 17 home Tests; four double hundreds across consecutive series."},
    {"year": "2018", "title": "England & South Africa tours", "detail": "Led from the front with 593 runs in England and 286 in South Africa."},
    {"year": "2018–19", "title": "Historic series win in Australia", "detail": "India became the first Asian side to win a Test series in Australia (2–1)."},
    {"year": "2021", "title": "Lead in England & WTC final", "detail": "Took India to the inaugural World Test Championship final; 2–1 up in England before the fifth Test was postponed."},
]

TIMELINE = [
    {"id": "t-1988", "year": "1988", "title": "Born in New Delhi", "era": "Childhood", "summary": "Born on 5 November 1988 to Prem and Saroj Kohli in a Punjabi family in New Delhi.", "story": "As a three-year-old, his family recalls, he would pick up a bat and ask his father to bowl to him. Cricket became the language of the household long before it became a career.", "route": "/biography"},
    {"id": "t-1998", "year": "1998", "title": "West Delhi Cricket Academy", "era": "Beginnings", "summary": "Joins the newly formed West Delhi Cricket Academy under coach Rajkumar Sharma.", "story": "Rajkumar Sharma became the defining mentor of his early years, shaping technique and temperament. Kohli also played matches at the Sumeet Dogra Academy during this period.", "route": "/biography"},
    {"id": "t-2006", "year": "2006", "title": "Delhi debut & the innings after loss", "era": "Delhi cricket", "summary": "First-class debut for Delhi in November 2006. In December, batted for Delhi against Karnataka the morning after his father's death and made 90.", "story": "His father Prem Kohli passed away on 18 December 2006. Kohli returned to the crease the next day to save the match for Delhi, before attending the funeral. The innings is widely seen as the moment his resolve was forged.", "route": "/domestic"},
    {"id": "t-2008u19", "year": "2008", "title": "U19 World Cup champion captain", "era": "India U19", "summary": "Captained India to the 2008 ICC U19 World Cup title in Malaysia, scoring 235 runs including a century against West Indies.", "story": "The title brought him national attention and an IPL contract with Royal Challengers Bangalore weeks later.", "route": "/icc-events"},
    {"id": "t-2008debut", "year": "2008", "title": "India debut", "era": "International", "summary": "ODI debut on 18 August 2008 against Sri Lanka at Dambulla.", "story": "Called up as a stand-in opener, he made 12 on debut. A year later he was a fixture in the middle order.", "route": "/odi"},
    {"id": "t-2009", "year": "2009", "title": "First international century", "era": "International", "summary": "107 vs Sri Lanka at Eden Gardens, 24 December 2009 — in a successful chase of 316.", "story": "Batting at four, he added a match-winning stand with Gautam Gambhir. The first of 86 international hundreds came, fittingly, in a chase.", "route": "/centuries"},
    {"id": "t-2011", "year": "2011", "title": "World Cup winner", "era": "ICC glory", "summary": "Hundred on World Cup debut vs Bangladesh; 35 in the final at Wankhede as India won the 2011 World Cup.", "story": "At 22, he carried Sachin Tendulkar on his shoulders on the lap of honour: 'He carried the burden of the nation for 21 years. It's time we carried him.'", "route": "/world-cups"},
    {"id": "t-2011test", "year": "2011–12", "title": "Test career begins", "era": "Test cricket", "summary": "Test debut at Kingston in June 2011; maiden Test century, 116, at Adelaide in January 2012.", "story": "On a tour where India were whitewashed, he was the lone centurion — a sign of the Test player to come.", "route": "/test"},
    {"id": "t-2014", "year": "2014–15", "title": "Captaincy era begins", "era": "Leadership", "summary": "Twin hundreds at Adelaide as stand-in captain; named full-time Test captain after MS Dhoni's retirement.", "story": "He scored 692 runs in the series, the most by an Indian in a Test series in Australia, and announced an aggressive, five-bowler philosophy.", "route": "/captaincy"},
    {"id": "t-2016", "year": "2016", "title": "The 973 season", "era": "IPL", "summary": "973 runs in IPL 2016 with four centuries — the most runs in a single IPL season.", "story": "He also took India to the World T20 semi-final with 273 runs at 136.50 and was named Player of the Tournament.", "route": "/rcb/season/2016"},
    {"id": "t-2018", "year": "2018", "title": "Conquering England", "era": "Test cricket", "summary": "593 runs on the 2018 England tour, including 149 at Edgbaston and 103 at Trent Bridge.", "story": "After averaging 13.40 in England in 2014, he returned as the series' top run-scorer — the definitive redemption arc. He swept the ICC's three major awards that year.", "route": "/iconic"},
    {"id": "t-2022", "year": "2022", "title": "MCG: 82* vs Pakistan", "era": "Iconic", "summary": "On 23 October 2022, rescued India from 31/4 to win off the last ball at the MCG.", "story": "The back-to-back sixes off Haris Rauf in the 19th over are considered among the greatest shots in T20 history.", "route": "/pakistan-2022"},
    {"id": "t-2022b", "year": "2022", "title": "The drought ends", "era": "Records", "summary": "122* vs Afghanistan at the Asia Cup — his first international hundred in 1,021 days, and maiden T20I century.", "story": "", "route": "/asia-cup"},
    {"id": "t-2023", "year": "2023", "title": "50th ODI hundred", "era": "Records", "summary": "117 vs New Zealand in the World Cup semi-final at Wankhede — the first batter to 50 ODI centuries.", "story": "He finished the tournament with 765 runs, the most in a single World Cup edition, and was Player of the Tournament.", "route": "/world-cups"},
    {"id": "t-2024", "year": "2024", "title": "T20 World Cup champion", "era": "ICC glory", "summary": "76 off 59 in the final vs South Africa at Bridgetown; Player of the Match. Retired from T20Is the same night.", "story": "After a lean tournament, he saved his best for the biggest day. India won by 7 runs.", "route": "/world-cups"},
    {"id": "t-2025ct", "year": "2025", "title": "Champions Trophy title", "era": "ICC glory", "summary": "100* vs Pakistan in Dubai and 84 in the semi-final vs Australia as India won the 2025 Champions Trophy.", "story": "He also became the fastest batter to 14,000 ODI runs during the tournament.", "route": "/world-cups"},
    {"id": "t-2025test", "year": "2025", "title": "Test retirement", "era": "Test cricket", "summary": "Announced retirement from Test cricket on 12 May 2025: 123 Tests, 9,230 runs, 30 hundreds.", "story": "", "route": "/test"},
    {"id": "t-2025ipl", "year": "2025", "title": "RCB's first IPL title", "era": "IPL", "summary": "RCB beat Punjab Kings by 6 runs on 3 June 2025 in Ahmedabad. Kohli top-scored with 43 and finished the season with 657 runs.", "story": "Eighteen seasons, one franchise, one number — and finally, the trophy.", "route": "/rcb/season/2025"},
    {"id": "t-2026ipl", "year": "2026", "title": "Back-to-back champions", "era": "IPL", "summary": "75* off 42 in the 2026 final vs Gujarat Titans; Player of the Match as RCB retained the title.", "story": "He was RCB's top run-scorer with 675 runs and passed 9,000 IPL runs during the season.", "route": "/rcb/season/2026"},
    {"id": "t-2026odi", "year": "2026", "title": "ODI milestones continue", "era": "ODI", "summary": "54th ODI hundred vs New Zealand (Jan 2026), 55th vs West Indies (Sep 2026), and 15,000 ODI runs — second only to Sachin Tendulkar.", "story": "Still active in ODIs, the 55 hundreds extend his all-time ODI record.", "route": "/odi"},
]

BIO_SECTIONS = [
    {"id": "childhood", "title": "Childhood", "body": "Born in New Delhi and raised in Uttam Nagar and later Meera Bagh, Kohli was a restless, sports-obsessed child. He studied at Vishal Bharti Public School and Savier Convent. His father, Prem, a criminal lawyer, was his first and most committed supporter."},
    {"id": "training", "title": "Early training & academy", "body": "In 1998, aged nine, he joined the West Delhi Cricket Academy run by Rajkumar Sharma. Sharma recognised both the talent and the temperament, and remains his lifelong coach and mentor."},
    {"id": "domestic", "title": "Delhi cricket", "body": "He came through Delhi's age-group system, made his first-class debut in November 2006, and produced the defining 90 against Karnataka the day after his father's death."},
    {"id": "u19", "title": "Under-19 journey", "body": "Captain of India at the 2008 U19 World Cup in Malaysia, he led a side including Ravindra Jadeja to the title, scoring 235 runs."},
    {"id": "entry", "title": "Entry into Indian cricket", "body": "Selected for the Sri Lanka ODI tour in August 2008, he cemented his place by 2009–10 with a maiden hundred at Eden Gardens and was part of the 2011 World Cup-winning squad."},
    {"id": "fitness", "title": "Fitness transformation", "body": "After the 2012 IPL, by his own account, he overhauled his diet and training. He became a symbol of a fitness-first culture in Indian cricket, with the Yo-Yo test becoming a selection benchmark during his captaincy."},
    {"id": "mentality", "title": "Playing mentality", "body": "Famed for intensity, he converts starts into big scores and thrives in chases, calculating targets by the over rather than the innings."},
    {"id": "leadership", "title": "Leadership journey", "body": "India's most successful Test captain by wins (40 of 68). He pushed for a five-bowler attack, fast-bowling depth and an expectation to win overseas."},
    {"id": "marriage", "title": "Marriage & family", "body": "Kohli married actor and producer Anushka Sharma on 11 December 2017 in Italy. They have two children and keep their family life largely private. Public wedding posts are linked to their original sources; this profile does not publish the children's names or images."},
    {"id": "legacy", "title": "Legacy", "body": "86 international centuries, 55 in ODIs — the most in the format's history — and titles across the 2011 World Cup, 2013 and 2025 Champions Trophies, the 2024 T20 World Cup, and RCB's 2025 and 2026 IPL crowns."},
]

FAMILY = [
    {"id": "father", "relation": "Father", "name": "Prem Kohli", "public_info": "A criminal lawyer who nurtured his son's cricket from the beginning. He passed away on 18 December 2006."},
    {"id": "mother", "relation": "Mother", "name": "Saroj Kohli", "public_info": "A homemaker, often described by Kohli as the steady presence of the family."},
    {"id": "brother", "relation": "Brother", "name": "Vikas Kohli", "public_info": "Elder brother."},
    {"id": "sister", "relation": "Sister", "name": "Bhavna Kohli Dhingra", "public_info": "Elder sister."},
    {"id": "wife", "relation": "Wife", "name": "Anushka Sharma", "public_info": "Actor and film producer. Married Kohli on 11 December 2017 in Italy. Public wedding photos and posts are linked at their original sources.", "links": [
        {"label": "Virat's wedding announcement and photo on X", "url": "https://x.com/imVkohli/status/940240175917084673"},
        {"label": "Virat Kohli on Instagram", "url": "https://www.instagram.com/virat.kohli/"},
        {"label": "Anushka Sharma on Instagram", "url": "https://www.instagram.com/anushkasharma/"},
    ]},
    {"id": "children", "relation": "Children", "name": "Two children", "public_info": "A daughter born in January 2021 and a son born in February 2024. The family has asked for their children's privacy to be respected; no images are shown here."},
]

IPL_SEASONS = [
    # year, matches, runs, avg, sr, hs, 100s, 50s, captain, rcb_result, orange_rank
    (2008, 13, 165, 15.00, 105.09, "38", 0, 0, False, "7th — league stage", None),
    (2009, 16, 246, 22.36, 112.32, "50", 0, 1, False, "Runners-up (lost final to Deccan Chargers)", None),
    (2010, 16, 307, 27.90, 144.81, "58", 0, 1, False, "Semi-finals (3rd)", None),
    (2011, 16, 557, 46.41, 121.08, "71", 0, 4, False, "Runners-up (lost final to CSK)", None),
    (2012, 16, 364, 28.00, 111.65, "73*", 0, 2, False, "5th — league stage", None),
    (2013, 16, 634, 45.28, 138.73, "99", 0, 6, True, "5th — league stage", None),
    (2014, 14, 359, 27.61, 122.10, "73", 0, 2, True, "7th — league stage", None),
    (2015, 16, 505, 45.90, 130.82, "82*", 0, 3, True, "Playoffs (lost Qualifier 2)", None),
    (2016, 16, 973, 81.08, 152.03, "113", 4, 7, True, "Runners-up (lost final to SRH by 8 runs)", 1),
    (2017, 10, 308, 30.80, 122.22, "64", 0, 4, True, "8th — league stage", None),
    (2018, 14, 530, 48.18, 139.10, "92*", 0, 4, True, "6th — league stage", None),
    (2019, 14, 464, 33.14, 141.46, "100", 1, 2, True, "8th — league stage", None),
    (2020, 15, 466, 42.36, 121.35, "90*", 0, 3, True, "Playoffs (lost Eliminator)", None),
    (2021, 15, 405, 28.92, 119.46, "72*", 0, 3, True, "Playoffs (lost Eliminator)", None),
    (2022, 16, 341, 22.73, 115.98, "73", 0, 2, False, "Playoffs (lost Qualifier 2)", None),
    (2023, 14, 639, 53.25, 139.82, "101*", 2, 6, False, "6th — league stage", None),
    (2024, 15, 741, 61.75, 154.69, "113*", 1, 5, False, "Playoffs (lost Eliminator)", 1),
    (2025, 15, 657, 54.75, 144.71, "73*", 0, 8, False, "CHAMPIONS — beat Punjab Kings by 6 runs", 3),
    (2026, 16, 675, 56.25, 165.85, "105*", 1, 5, False, "CHAMPIONS — beat Gujarat Titans by 5 wickets", 4),
]
IPL_HIGHLIGHTS = {
    2008: "Bought after the U19 World Cup triumph; a learning season alongside Dravid and Kallis.",
    2011: "Promoted up the order; 557 runs as RCB reached the final with Chris Gayle.",
    2013: "First full season as captain; 634 runs, a 99 vs Delhi among them.",
    2016: "Four centuries, seven fifties, 973 runs — the greatest individual IPL season. 113 off 50 vs Kings XI in a rain-shortened game; 229-run stand with AB de Villiers vs Gujarat Lions.",
    2019: "Maiden century in two years: 100 off 58 vs KKR at Eden Gardens.",
    2023: "Back-to-back hundreds vs SRH (100) and GT (101*).",
    2024: "Orange Cap with 741 runs; 113* vs Rajasthan; became the first to 8,000 IPL runs.",
    2025: "Eight fifties and 657 runs. 43 off 35 in the final as RCB won their first title after 18 seasons.",
    2026: "16 matches, 675 runs, average 56.25 and strike rate 165.85; highest 105*, with one century and five fifties. 75* off 42 in the final vs GT — Player of the Match. Crossed 9,000 IPL runs.",
}

AWARDS = [
    ("Arjuna Award", 2013, "Government of India", "National honour for outstanding sporting achievement", "national"),
    ("Padma Shri", 2017, "Government of India", "Fourth-highest civilian award", "national"),
    ("Rajiv Gandhi Khel Ratna (now Major Dhyan Chand Khel Ratna)", 2018, "Government of India", "India's highest sporting honour", "national"),
    ("ICC ODI Cricketer of the Year", 2012, "ICC", "ODI performances of 2011–12", "icc"),
    ("ICC ODI Cricketer of the Year", 2017, "ICC", "Dominant ODI year", "icc"),
    ("Sir Garfield Sobers Trophy (ICC Cricketer of the Year)", 2017, "ICC", "Best all-format player", "icc"),
    ("ICC ODI Cricketer of the Year", 2018, "ICC", "Part of a clean sweep of ICC's top three awards", "icc"),
    ("ICC Test Cricketer of the Year", 2018, "ICC", "Test runs across SA, England & Australia tours", "icc"),
    ("Sir Garfield Sobers Trophy (ICC Cricketer of the Year)", 2018, "ICC", "First player to win all three major ICC awards in one year", "icc"),
    ("ICC Spirit of Cricket Award", 2019, "ICC", "Asked fans not to boo Steve Smith at the 2019 World Cup", "icc"),
    ("ICC Male Cricketer of the Decade (Sir Garfield Sobers Award)", 2020, "ICC", "2011–2020", "icc"),
    ("ICC ODI Cricketer of the Decade", 2020, "ICC", "2011–2020", "icc"),
    ("ICC ODI Cricketer of the Year", 2023, "ICC", "765-run World Cup and 50th ODI hundred", "icc"),
    ("Wisden Leading Cricketer in the World", 2016, "Wisden", "Awarded for 2016", "media"),
    ("Wisden Leading Cricketer in the World", 2017, "Wisden", "Awarded for 2017", "media"),
    ("Wisden Leading Cricketer in the World", 2018, "Wisden", "Awarded for 2018", "media"),
    ("Wisden Cricketer of the Year", 2019, "Wisden", "For the 2018 English season", "media"),
    ("ICC U19 World Cup winning captain", 2008, "ICC", "Malaysia", "tournament"),
    ("T20 World Cup Player of the Tournament", 2014, "ICC", "319 runs at 106.33", "tournament"),
    ("T20 World Cup Player of the Tournament", 2016, "ICC", "273 runs at 136.50", "tournament"),
    ("ODI World Cup Player of the Tournament", 2023, "ICC", "765 runs, a World Cup record", "tournament"),
    ("T20 World Cup final Player of the Match", 2024, "ICC", "76 (59) vs South Africa", "tournament"),
    ("IPL Orange Cap", 2016, "IPL", "973 runs", "ipl"),
    ("IPL Most Valuable Player", 2016, "IPL", "973 runs, 4 centuries", "ipl"),
    ("IPL Orange Cap", 2024, "IPL", "741 runs", "ipl"),
    ("IPL final Player of the Match", 2026, "IPL", "75* (42) vs Gujarat Titans", "ipl"),
    ("Barmy Army International Player of the Year", 2017, "Barmy Army", "", "media"),
    ("Barmy Army International Player of the Year", 2018, "Barmy Army", "", "media"),
]

RECORDS = [
    ("Most ODI centuries", "55", "ODI", "International", "2026", "Passed Sachin Tendulkar's 49 with his 50th on 15 Nov 2023 and has kept extending the record.", "Current", "Batting"),
    ("First batter to 50 ODI centuries", "117 vs NZ, Mumbai", "ODI", "2023 World Cup semi-final", "2023", "Achieved in his 279th innings.", "Historic", "Batting"),
    ("Most runs in a single ODI World Cup", "765", "ODI", "ICC Cricket World Cup 2023", "2023", "Broke Tendulkar's 673 from 2003. 11 innings, avg 95.62, 3 hundreds, 6 fifties.", "Current", "World Cup"),
    ("Most runs in T20 World Cup history", "1,292", "T20I", "ICC T20 World Cup", "2012–2024", "Across six editions at an average of 58.72.", "Current", "World Cup"),
    ("Two T20 World Cup Player of the Tournament awards", "2014, 2016", "T20I", "ICC T20 World Cup", "2016", "Only player to win it twice.", "Current", "World Cup"),
    ("Most runs in IPL history", "9,336", "T20", "IPL", "2026", "First batter to 8,000 (2024) and 9,000 (2026) IPL runs — all for one franchise.", "Current", "IPL"),
    ("Most runs in a single IPL season", "973", "T20", "IPL 2016", "2016", "Four centuries and seven fifties in 16 matches.", "Current", "IPL"),
    ("Most IPL centuries", "8", "T20", "IPL", "2024", "Four came in 2016 alone.", "Current", "IPL"),
    ("Most IPL seasons with one franchise", "19 (2008–2026)", "T20", "IPL / RCB", "2026", "Only player to have represented a single franchise in every IPL season.", "Current", "RCB"),
    ("Most double hundreds as Test captain", "7", "Test", "International", "2019", "All seven of his Test double centuries came as captain.", "Current", "Captaincy"),
    ("Most Test wins as India captain", "40", "Test", "International", "2022", "40 wins in 68 Tests (58.82%).", "Current", "Captaincy"),
    ("Most runs by an Indian in a Test series in Australia", "692", "Test", "Border–Gavaskar Trophy 2014–15", "2015", "Four centuries in four Tests.", "Current", "Test"),
    ("Fastest to 10,000 ODI runs", "205 innings", "ODI", "International", "2018", "Reached vs West Indies at Visakhapatnam.", "Current", "Batting"),
    ("Fastest to 13,000 ODI runs", "267 innings", "ODI", "Asia Cup 2023", "2023", "", "Current", "Batting"),
    ("Fastest to 14,000 ODI runs", "287 innings", "ODI", "Champions Trophy 2025", "2025", "Reached during the 100* vs Pakistan in Dubai.", "Current", "Batting"),
    ("Second batter to 15,000 ODI runs", "15,000+", "ODI", "International", "2026", "Only Sachin Tendulkar had reached the mark before him.", "Current", "Batting"),
    ("Only player to win all three major ICC awards in a year", "2018", "All", "ICC Awards", "2018", "Cricketer of the Year, Test and ODI Player of the Year.", "Current", "Batting"),
    ("Most ICC individual awards", "10", "All", "ICC Awards", "2023", "Four ODI POTY, two Cricketer of the Year, Test POTY, Spirit of Cricket and two decade awards.", "Current", "Batting"),
    ("Highest T20I score by an Indian", "122*", "T20I", "Asia Cup 2022", "2022", "Later surpassed by other Indian batters.", "Broken", "Batting"),
    ("Most T20I runs in history (at retirement)", "4,188", "T20I", "International", "2024", "Overtaken later by Rohit Sharma.", "Broken", "Batting"),
    ("Highest partnership in IPL history", "229 with AB de Villiers", "T20", "IPL 2016", "2016", "vs Gujarat Lions, Bengaluru. Has since been surpassed.", "Broken", "Partnerships"),
    ("Most ODI centuries while chasing", "Data pending", "ODI", "International", "—", "Widely reported as the most of any batter; exact current count not verified here.", "Unverified", "Chasing"),
    ("Captained India to No.1 Test ranking", "Oct 2016 – Mar 2020", "Test", "ICC rankings", "2016", "India also won the ICC Test Championship mace for five straight years.", "Historic", "Captaincy"),
    ("U19 World Cup-winning captain", "2008", "U19", "ICC U19 World Cup", "2008", "Malaysia 2008.", "Historic", "Domestic"),
    ("Asia Cup highest individual score by an Indian", "183", "ODI", "Asia Cup 2012", "2012", "vs Pakistan at Mirpur, also his career-best ODI score.", "Current", "Asia Cup"),
]

TOURNAMENTS = [
    # type, year, host, matches, runs, hs, avg, sr, 100s, 50s, team_result, key, awards
    ("ODI World Cup", 2011, "India/SL/BAN", 9, 282, "100*", 35.25, None, 1, 1, "Champions", "100* on WC debut vs Bangladesh; 35 in the final.", ""),
    ("ODI World Cup", 2015, "Australia/NZ", 8, 305, "107", 50.83, None, 1, 0, "Semi-finals", "107 vs Pakistan at Adelaide.", ""),
    ("ODI World Cup", 2019, "England", 9, 443, "82", 55.37, None, 0, 5, "Semi-finals", "Five consecutive fifties; captain.", ""),
    ("ODI World Cup", 2023, "India", 11, 765, "117", 95.62, 90.31, 3, 6, "Runners-up", "50th ODI hundred in the semi-final; 54 in the final.", "Player of the Tournament"),
    ("T20 World Cup", 2012, "Sri Lanka", 5, 185, "78*", 46.25, None, 0, 2, "Super 8", "78* vs Pakistan in Colombo.", ""),
    ("T20 World Cup", 2014, "Bangladesh", 6, 319, "77", 106.33, 129.14, 0, 4, "Runners-up", "72* in the semi vs SA; 77 in the final.", "Player of the Tournament"),
    ("T20 World Cup", 2016, "India", 5, 273, "89*", 136.50, 146.77, 0, 3, "Semi-finals", "82* vs Australia at Mohali.", "Player of the Tournament"),
    ("T20 World Cup", 2021, "UAE/Oman", 5, 68, "57", None, None, 0, 1, "Super 12", "57 vs Pakistan; final tournament as T20I captain.", ""),
    ("T20 World Cup", 2022, "Australia", 6, 296, "82*", 98.66, 136.40, 0, 4, "Semi-finals", "82* vs Pakistan at the MCG. Top run-scorer.", ""),
    ("T20 World Cup", 2024, "West Indies/USA", 8, 151, "76", 18.87, 112.68, 0, 1, "Champions", "76 (59) in the final; retired from T20Is after.", "Final Player of the Match"),
    ("Champions Trophy", 2009, "South Africa", None, None, "79*", None, None, 0, 1, "Group stage", "79* vs West Indies.", ""),
    ("Champions Trophy", 2013, "England & Wales", 5, 176, "58*", None, None, 0, 1, "Champions", "43 off 34 in the rain-shortened final vs England.", ""),
    ("Champions Trophy", 2017, "England & Wales", 5, 258, "96*", 129.00, None, 0, 3, "Runners-up", "81* vs Pakistan, 96* vs Bangladesh (SF); captain.", ""),
    ("Champions Trophy", 2025, "Pakistan/UAE", 5, 218, "100*", 54.50, None, 1, 1, "Champions", "100* vs Pakistan; 84 vs Australia in the semi.", "Player of the Match (vs PAK, SF vs AUS)"),
    ("U19 World Cup", 2008, "Malaysia", 6, 235, "100", 47.00, None, 1, 0, "Champions", "Captain; 100 vs West Indies.", "Winning captain"),
    ("World Test Championship", 2021, "Southampton", 1, 57, "44", None, None, 0, 0, "Runners-up", "Captained India in the inaugural WTC final.", ""),
    ("World Test Championship", 2023, "The Oval", 1, 63, "49", None, None, 0, 0, "Runners-up", "", ""),
    ("Asia Cup", 2010, "Sri Lanka (ODI)", None, None, None, None, None, 0, None, "Champions", "", ""),
    ("Asia Cup", 2012, "Bangladesh (ODI)", 3, 357, "183", 119.00, None, 2, 0, "Group stage", "183 vs Pakistan, 108 vs Sri Lanka.", ""),
    ("Asia Cup", 2014, "Bangladesh (ODI)", 4, None, "136", None, None, 1, None, "Group stage", "136 vs Bangladesh at Fatullah as captain.", ""),
    ("Asia Cup", 2016, "Bangladesh (T20I)", None, None, None, None, None, 0, None, "Champions", "49 vs Pakistan on a tricky Mirpur pitch.", ""),
    ("Asia Cup", 2022, "UAE (T20I)", 5, 276, "122*", 92.00, 147.59, 1, 2, "Super Four", "122* vs Afghanistan, 60 vs Pakistan.", ""),
    ("Asia Cup", 2023, "Pakistan/SL (ODI)", None, None, "122*", None, None, 1, 0, "Champions", "122* off 94 vs Pakistan in Colombo.", ""),
]

ICONIC = [
    ("82* vs Pakistan", "T20I", 82, 53, True, "Pakistan", "MCG, Melbourne", "2022-10-23", "T20 World Cup 2022", "Won by 4 wickets", "From 31/4, chasing 160 against Pakistan in front of 90,293 fans, he hit Haris Rauf for two sixes in the 19th over and steered India home off the final ball.", "Widely regarded as the greatest T20I innings ever played.", "/pakistan-2022"),
    ("76 vs South Africa", "T20I", 76, 59, False, "South Africa", "Kensington Oval, Bridgetown", "2024-06-29", "T20 World Cup 2024 final", "Won by 7 runs", "Arrived with India 23/1 and saw them slip to 34/3; anchored to 176/7.", "Player of the Match in a World Cup final, in his last T20I.", "/world-cups"),
    ("133* vs Sri Lanka", "ODI", 133, 86, True, "Sri Lanka", "Bellerive Oval, Hobart", "2012-02-28", "CB Series 2012", "Won by 7 wickets", "India needed 321 in 40 overs to stay alive. He got them there in 36.4.", "Shredded Lasith Malinga for 24 runs in an over.", "/centuries"),
    ("183 vs Pakistan", "ODI", 183, 148, False, "Pakistan", "Mirpur", "2012-03-18", "Asia Cup 2012", "Won by 6 wickets", "Chasing 330, he walked in at 0/1 and was out with the match all but won.", "His highest ODI score and the highest in Asia Cup history.", "/asia-cup"),
    ("116 vs Australia", "Test", 116, None, False, "Australia", "Adelaide Oval", "2012-01-24", "Border–Gavaskar Trophy 2011–12", "Lost", "Maiden Test hundred on a tour where India lost 0–4.", "The only Indian century of the series.", "/test"),
    ("149 vs England", "Test", 149, 225, False, "England", "Edgbaston, Birmingham", "2018-08-01", "Pataudi Trophy 2018", "Lost by 31 runs", "Made 149 of India's 274 in the first innings, then 51 in the second.", "Exorcised the ghosts of the 2014 tour.", "/test"),
    ("103 vs England", "Test", 103, None, False, "England", "Trent Bridge, Nottingham", "2018-08-18", "Pataudi Trophy 2018", "Won by 203 runs", "Followed a first-innings 97 with a hundred to set up a big win.", "Dedicated to his wife Anushka.", "/test"),
    ("254* vs South Africa", "Test", 254, 336, True, "South Africa", "MCA Stadium, Pune", "2019-10-10", "Freedom Trophy 2019", "Won by inns & 137 runs", "His career-best Test score — his seventh double hundred.", "Most Test double centuries by an Indian.", "/test"),
    ("166* vs Sri Lanka", "ODI", 166, 110, True, "Sri Lanka", "Greenfield Stadium, Thiruvananthapuram", "2023-01-15", "Bilateral series 2023", "Won by 317 runs", "Eight sixes as India recorded the largest margin of victory in ODI history.", "His 46th ODI century.", "/centuries"),
    ("122* vs Afghanistan", "T20I", 122, 61, True, "Afghanistan", "Dubai", "2022-09-08", "Asia Cup 2022", "Won by 101 runs", "Ended a 1,021-day wait for an international hundred.", "Maiden and only T20I century; 12 fours, 6 sixes.", "/asia-cup"),
    ("122* vs Pakistan", "ODI", 122, 94, True, "Pakistan", "R. Premadasa, Colombo", "2023-09-11", "Asia Cup 2023 Super Four", "Won by 228 runs", "Added 233 with KL Rahul on a reserve day.", "Fastest to 13,000 ODI runs during this knock.", "/asia-cup"),
    ("117 vs New Zealand", "ODI", 117, 113, False, "New Zealand", "Wankhede, Mumbai", "2023-11-15", "ODI World Cup 2023 semi-final", "Won by 70 runs", "Hundred number 50, at Tendulkar's home ground with Tendulkar in the stands.", "First batter to 50 ODI centuries.", "/world-cups"),
    ("100* vs Pakistan", "ODI", 100, 111, True, "Pakistan", "Dubai", "2025-02-23", "Champions Trophy 2025", "Won by 6 wickets", "Finished the chase with a four that also completed his century.", "51st ODI hundred; fastest to 14,000 ODI runs.", "/world-cups"),
    ("82* vs Australia", "T20I", 82, 51, True, "Australia", "PCA Stadium, Mohali", "2016-03-27", "World T20 2016", "Won by 6 wickets", "A knockout-style group game chasing 161; India were 49/3.", "Ranked among the finest T20 chases ever.", "/world-cups"),
    ("75* vs Gujarat Titans", "IPL", 75, 42, True, "Gujarat Titans", "Narendra Modi Stadium, Ahmedabad", "2026-05-31", "IPL 2026 final", "Won by 5 wickets", "Chasing 156, he anchored RCB home with two overs to spare.", "Player of the Match as RCB went back-to-back.", "/rcb/season/2026"),
]

PARTNERSHIPS = [
    ("Gautam Gambhir", 83, "ODI", "2011 World Cup final", "Sri Lanka", "Wankhede, Mumbai", 2011, "3rd wicket, rebuilding from 31/2 in a chase of 275.", "Won"),
    ("Hardik Pandya", 113, "T20I", "T20 World Cup 2022", "Pakistan", "MCG, Melbourne", 2022, "5th wicket from 31/4.", "Won"),
    ("Ajinkya Rahane", 365, "Test", "1st Test 2016, Indore", "New Zealand", "Holkar Stadium, Indore", 2016, "4th wicket: Kohli 211, Rahane 188.", "Won"),
    ("Rohit Sharma", 246, "ODI", "1st ODI 2018, Guwahati", "West Indies", "Barsapara, Guwahati", 2018, "2nd wicket: Kohli 140, Rohit 152* chasing 323.", "Won"),
    ("Ravindra Jadeja", 225, "Test", "2nd Test 2019, Pune", "South Africa", "MCA Stadium, Pune", 2019, "Built around Kohli's 254*.", "Won"),
    ("Shreyas Iyer", 163, "ODI", "2023 World Cup semi-final", "New Zealand", "Wankhede, Mumbai", 2023, "3rd wicket: Kohli 117, Iyer 105.", "Won"),
    ("KL Rahul", 233, "ODI", "Asia Cup 2023 Super Four", "Pakistan", "R. Premadasa, Colombo", 2023, "Unbroken 3rd-wicket stand.", "Won"),
    ("Axar Patel", 72, "T20I", "T20 World Cup 2024 final", "South Africa", "Bridgetown", 2024, "4th wicket from 34/3.", "Won"),
    ("AB de Villiers", 229, "IPL", "IPL 2016", "Gujarat Lions", "Chinnaswamy, Bengaluru", 2016, "Kohli 109, de Villiers 129*.", "Won"),
    ("AB de Villiers", 215, "IPL", "IPL 2015", "Mumbai Indians", "Wankhede, Mumbai", 2015, "Unbroken 2nd-wicket stand.", "Won"),
]

FIFTIES = [
    ("T20I", 82, 53, True, "Pakistan", "MCG, Melbourne", "2022-10-23", "T20 World Cup 2022", "Won", True, "From 31/4 to a last-ball win."),
    ("T20I", 82, 51, True, "Australia", "Mohali", "2016-03-27", "World T20 2016", "Won", True, "Quarter-final-style group decider."),
    ("T20I", 89, 47, True, "West Indies", "Wankhede, Mumbai", "2016-03-31", "World T20 2016 SF", "Lost", False, "India posted 192/2."),
    ("T20I", 72, 44, True, "South Africa", "Mirpur", "2014-04-04", "World T20 2014 SF", "Won", True, "Chased 173."),
    ("T20I", 77, 58, False, "Sri Lanka", "Mirpur", "2014-04-06", "World T20 2014 final", "Lost", False, "Lone hand in the final."),
    ("T20I", 78, 61, True, "Pakistan", "Colombo", "2012-09-30", "World T20 2012", "Won", True, ""),
    ("T20I", 55, 37, True, "Pakistan", "Eden Gardens, Kolkata", "2016-03-19", "World T20 2016", "Won", True, "On a turning, rain-hit pitch."),
    ("T20I", 76, 59, False, "South Africa", "Bridgetown", "2024-06-29", "T20 World Cup 2024 final", "Won", True, "Player of the Match."),
    ("T20I", 94, 50, True, "West Indies", "Hyderabad", "2019-12-06", "Bilateral series", "Won", True, "Chased 208."),
    ("T20I", 64, 44, True, "Bangladesh", "Adelaide", "2022-11-02", "T20 World Cup 2022", "Won", False, ""),
    ("T20I", 62, 44, True, "Netherlands", "SCG, Sydney", "2022-10-27", "T20 World Cup 2022", "Won", False, ""),
    ("T20I", 50, 40, False, "England", "Adelaide", "2022-11-10", "T20 World Cup 2022 SF", "Lost", False, ""),
    ("T20I", 57, 49, False, "Pakistan", "Dubai", "2021-10-24", "T20 World Cup 2021", "Lost", False, ""),
    ("ODI", 85, 116, False, "Australia", "Chepauk, Chennai", "2023-10-08", "ODI World Cup 2023", "Won", True, "From 2/3 chasing 200."),
    ("ODI", 95, 104, False, "New Zealand", "Dharamsala", "2023-10-22", "ODI World Cup 2023", "Won", True, ""),
    ("ODI", 88, 94, False, "Sri Lanka", "Wankhede, Mumbai", "2023-11-02", "ODI World Cup 2023", "Won", False, ""),
    ("ODI", 54, 63, False, "Australia", "Ahmedabad", "2023-11-19", "ODI World Cup 2023 final", "Lost", False, ""),
    ("ODI", 82, 77, False, "Australia", "The Oval, London", "2019-06-09", "ODI World Cup 2019", "Won", False, ""),
    ("ODI", 77, 65, False, "Pakistan", "Old Trafford, Manchester", "2019-06-16", "ODI World Cup 2019", "Won", False, ""),
    ("ODI", 72, 82, False, "West Indies", "Old Trafford, Manchester", "2019-06-27", "ODI World Cup 2019", "Won", True, ""),
    ("ODI", 81, 68, True, "Pakistan", "Edgbaston, Birmingham", "2017-06-04", "Champions Trophy 2017", "Won", False, ""),
    ("ODI", 96, 78, True, "Bangladesh", "Edgbaston, Birmingham", "2017-06-15", "Champions Trophy 2017 SF", "Won", True, ""),
    ("ODI", 84, 98, False, "Australia", "Dubai", "2025-03-04", "Champions Trophy 2025 SF", "Won", True, "Player of the Match in the semi-final chase."),
    ("ODI", 74, 81, True, "Australia", "SCG, Sydney", "2025-10-25", "Bilateral series", "Won", True, "After two ducks earlier in the series."),
    ("ODI", 65, 45, True, "South Africa", "Visakhapatnam", "2025-12-06", "Bilateral series", "Won", True, "Player of the Series (302 runs)."),
    ("Test", 97, 152, False, "England", "Trent Bridge, Nottingham", "2018-08-18", "Pataudi Trophy 2018", "Won", False, "Followed by 103 in the second innings."),
    ("Test", 79, 201, False, "South Africa", "Newlands, Cape Town", "2022-01-11", "Freedom Trophy 2021–22", "Lost", False, "Last Test as captain."),
    ("Test", 70, 102, False, "New Zealand", "Chinnaswamy, Bengaluru", "2024-10-16", "NZ in India 2024", "Lost", False, ""),
    ("IPL", 43, 35, False, "Punjab Kings", "Ahmedabad", "2025-06-03", "IPL 2025 final", "Won", True, "Top score in RCB's maiden title win (landmark innings, not a fifty)."),
    ("IPL", 75, 42, True, "Gujarat Titans", "Ahmedabad", "2026-05-31", "IPL 2026 final", "Won", True, "Player of the Match."),
    ("IPL", 81, 44, False, "Gujarat Titans", "Chinnaswamy, Bengaluru", "2026-04-24", "IPL 2026", "Won", True, "Player of the Match, chasing 206."),
    ("IPL", 69, 38, True, "Sunrisers Hyderabad", "Chinnaswamy, Bengaluru", "2026-04-11", "IPL 2026", "Won", True, "Chasing 202."),
    ("IPL", 92, 47, False, "Punjab Kings", "Dharamsala", "2024-05-09", "IPL 2024", "Won", False, "Part of RCB's six-match winning streak."),
    ("ODI", 35, 49, False, "Sri Lanka", "Wankhede, Mumbai", "2011-04-02", "ODI World Cup 2011 final", "Won", True, "83-run stand with Gambhir (landmark innings, not a fifty)."),
]

CENTURY_STORIES = {
    "2009-12-24": "Maiden ODI hundred, in a 316-run chase at Eden Gardens.",
    "2011-02-19": "Century on World Cup debut in the tournament opener.",
    "2012-01-24": "Maiden Test hundred — the only Indian century of the series.",
    "2012-02-28": "The Hobart heist: 321 chased in 36.4 overs to stay alive in the CB Series.",
    "2012-03-18": "Career-best 183 in a 330 chase against Pakistan.",
    "2014-12-09": "Twin hundreds in his first Test as captain.",
    "2015-02-15": "First World Cup hundred against Pakistan.",
    "2016-07-21": "Maiden Test double century, North Sound.",
    "2018-08-01": "149 at Edgbaston — the England redemption.",
    "2018-12-14": "Perth masterclass on a spicy pitch.",
    "2019-10-10": "Career-best 254* in Pune.",
    "2019-11-22": "First Test hundred in pink-ball cricket.",
    "2022-09-08": "Ended a 1,021-day drought; maiden T20I hundred.",
    "2023-01-15": "Eight sixes in a world-record 317-run win.",
    "2023-09-10": "Asia Cup masterclass vs Pakistan (played over a reserve day).",
    "2023-11-05": "49th — on his 35th birthday, equalling Tendulkar.",
    "2023-11-15": "50th ODI century — a new world record.",
    "2024-11-22": "30th Test hundred at Perth — ended a long overseas wait.",
    "2025-02-23": "Finished the chase with the four that completed his hundred.",
    "2025-11-30": "135 at Ranchi — 52nd ODI hundred.",
    "2026-01-18": "124 at Indore in a series decider.",
    "2026-09-27": "55th ODI hundred, 139* in a chase.",
}
KNOWN_BOUNDARIES = {"2022-09-08": (12, 6), "2012-03-18": (22, 1), "2012-02-28": (16, 2), "2019-10-10": (33, 2), "2018-08-01": (22, 1), "2023-01-15": (13, 8), "2023-11-15": (9, 2), "2025-02-23": (7, 0)}
KNOWN_TEST_BALLS = {"2019-10-10": 336, "2018-08-01": 225}
COMPETITION = {
    "2011-02-19": "ODI World Cup 2011", "2012-02-28": "CB Series 2012", "2012-03-13": "Asia Cup 2012", "2012-03-18": "Asia Cup 2012",
    "2014-02-26": "Asia Cup 2014", "2015-02-15": "ODI World Cup 2015", "2022-09-08": "Asia Cup 2022", "2023-09-10": "Asia Cup 2023",
    "2023-10-19": "ODI World Cup 2023", "2023-11-05": "ODI World Cup 2023", "2023-11-15": "ODI World Cup 2023", "2025-02-23": "Champions Trophy 2025",
}

VIDEOS = [
    ("Virat Kohli magic at the MCG", "ICC", "Pakistan matches", "https://www.youtube.com/watch?v=WBC_imavsmQ", "WBC_imavsmQ"),
    ("The Epic Montage | T20 World Cup 2024 Final", "ICC", "World Cup", "https://www.youtube.com/watch?v=3yiWqnKl7lQ", "3yiWqnKl7lQ"),
    ("Virat Kohli wins ICC Male Cricketer of the Decade", "ICC", "Records", "https://www.youtube.com/watch?v=o_IZG7-ZEiE", "o_IZG7-ZEiE"),
    ("Behind the scenes of India's win over Pakistan | ICC T20 World Cup 2022", "ICC", "Pakistan matches", "https://www.youtube.com/watch?v=cXxfvdVFt58", "cXxfvdVFt58"),
    ("Bold Diaries: What's in Virat Kohli's kitbag?", "Royal Challengers Bengaluru", "Interviews", "https://www.youtube.com/watch?v=xwxEuELT9ag", "xwxEuELT9ag"),
    ("Virat Kohli batting on a Green wicket | Bold Diaries", "Royal Challengers Bengaluru", "Iconic innings", "https://www.youtube.com/watch?v=tDd5xxJQsEo", "tDd5xxJQsEo"),
    ("Mr. Nags Gatecrashes RCB's IPL 2025 Trophy Celebrations", "Royal Challengers Bengaluru", "Celebrations", "https://www.youtube.com/watch?v=pRVYKdpfDl8", "pRVYKdpfDl8"),
    ("Virat Kohli RCB net session: Bold Diaries", "Royal Challengers Bengaluru", "RCB", "https://www.youtube.com/watch?v=yXlsY2K-uTw", "yXlsY2K-uTw"),
    ("Kohli reflects on the IPL 2025 win", "Royal Challengers Bengaluru", "RCB", "https://www.youtube.com/watch?v=WZPY3xVedQc", "WZPY3xVedQc"),
    ("Full Squad Unveil at RCB Unbox 2025", "Royal Challengers Bengaluru", "RCB", "https://www.youtube.com/watch?v=he1KGC9dkeE", "he1KGC9dkeE"),
]

GALLERY = [
    ("Walking out at night", "Iconic moments", "AI artwork (not a photograph of Virat Kohli)", "hero_18"),
    ("The red-and-gold roar", "RCB", "AI artwork (not a photograph of Virat Kohli)", "rcb_18"),
    ("A night at the G", "Pakistan match", "AI artwork (not a photograph of Virat Kohli)", "mcg_night"),
    ("Eden Gardens under lights", "India", "Pexels", "https://images.pexels.com/photos/32945758/pexels-photo-32945758.jpeg"),
    ("Tricolour at the MCG", "World Cups", "Pexels", "https://images.pexels.com/photos/15862398/pexels-photo-15862398.jpeg"),
    ("Packed house, Ahmedabad", "Trophy celebrations", "Pexels", "https://images.pexels.com/photos/36741131/pexels-photo-36741131.jpeg"),
    ("Silverware", "Awards", "Pexels", "https://images.pexels.com/photos/6532362/pexels-photo-6532362.jpeg"),
    ("Stumps at dawn", "Test cricket", "Unsplash", "https://images.unsplash.com/photo-1759733841123-b8e1d75ee45c"),
    ("The drive", "Training", "Unsplash", "https://images.unsplash.com/photo-1779488389208-fd2dd9550919"),
]
GEN_IMAGES = {
    "hero_18": "https://static.prod-images.emergentagent.com/jobs/a9e43b9f-4bc4-4993-b91e-deae41aacf55/images/61021d88472eefd7391a9a3da3bb1b52f2e7c973dc551c788eff9075614173e8.jpeg",
    "rcb_18": "https://static.prod-images.emergentagent.com/jobs/a9e43b9f-4bc4-4993-b91e-deae41aacf55/images/07779dac9d8a28f462d89949256b8a759d99b68fba50b797c8c9ffdbe1190031.jpeg",
    "mcg_night": "https://static.prod-images.emergentagent.com/jobs/a9e43b9f-4bc4-4993-b91e-deae41aacf55/images/6d48fc2def87dc1b8d76dd370c8aec0547b2a57630dadbb692a0b9047115cb07.jpeg",
}

QUIZ = [
    ("career", "In which year did Kohli make his ODI debut?", ["2006", "2008", "2010", "2011"], 1, "18 August 2008 vs Sri Lanka at Dambulla."),
    ("career", "Who was his childhood coach at the West Delhi Cricket Academy?", ["Rajkumar Sharma", "Gary Kirsten", "Ravi Shastri", "Chetan Chauhan"], 0, "Rajkumar Sharma, since 1998."),
    ("career", "When did he announce his Test retirement?", ["Jan 2025", "12 May 2025", "Jun 2024", "Dec 2025"], 1, "12 May 2025."),
    ("career", "How many Tests did he play?", ["113", "118", "123", "131"], 2, "123 Tests, 9,230 runs."),
    ("records", "How many ODI centuries has he scored (as of the last data update)?", ["49", "51", "53", "55"], 3, "55 — the most in ODI history."),
    ("records", "What is his highest Test score?", ["235", "243", "254*", "211"], 2, "254* vs South Africa, Pune 2019."),
    ("records", "How many runs did he score in IPL 2016?", ["741", "848", "973", "1001"], 2, "973 — still the single-season record."),
    ("records", "How many Test double centuries did he score?", ["4", "5", "6", "7"], 3, "Seven, all as captain."),
    ("worldcup", "How many runs did he score at the 2023 ODI World Cup?", ["673", "711", "765", "802"], 2, "765, a single-edition record."),
    ("worldcup", "Against whom did he score 76 in the 2024 T20 World Cup final?", ["Australia", "England", "South Africa", "Afghanistan"], 2, "South Africa, at Bridgetown."),
    ("worldcup", "Which T20 World Cups did he win Player of the Tournament?", ["2012 & 2014", "2014 & 2016", "2016 & 2022", "2021 & 2024"], 1, "2014 and 2016."),
    ("worldcup", "Who did he share an 83-run stand with in the 2011 World Cup final?", ["Sachin Tendulkar", "MS Dhoni", "Gautam Gambhir", "Yuvraj Singh"], 2, "Gautam Gambhir."),
    ("rcb", "In which year did RCB win their first IPL title?", ["2016", "2023", "2024", "2025"], 3, "2025, beating Punjab Kings by 6 runs."),
    ("rcb", "What did Kohli score in the 2026 IPL final?", ["43", "59*", "75*", "81"], 2, "75* off 42 vs Gujarat Titans."),
    ("rcb", "Who was his partner in the 229-run IPL stand of 2016?", ["Chris Gayle", "AB de Villiers", "KL Rahul", "Shane Watson"], 1, "AB de Villiers vs Gujarat Lions."),
    ("innings", "Guess the innings: 183 off 148 balls, chasing 330.", ["vs Sri Lanka, Hobart", "vs Pakistan, Mirpur", "vs Australia, Jaipur", "vs WI, Vizag"], 1, "Asia Cup 2012."),
    ("innings", "Guess the innings: two sixes off Haris Rauf in the 19th over.", ["Dubai 2021", "MCG 2022", "Colombo 2023", "Edgbaston 2017"], 1, "MCG, 23 Oct 2022."),
    ("score", "Guess the score: his knock vs Pakistan at the MCG in 2022.", ["78*", "82*", "89*", "94*"], 1, "82* off 53."),
    ("score", "Guess the score: his 50th ODI century vs New Zealand.", ["101*", "113", "117", "124"], 2, "117 off 113 balls."),
    ("score", "Guess the score: maiden T20I hundred vs Afghanistan.", ["100*", "113", "122*", "131"], 2, "122* off 61."),
]
TIMELINE_CHALLENGE = ["U19 World Cup title", "ODI debut", "2011 World Cup win", "Test captaincy begins", "973 IPL runs", "MCG 82*", "50th ODI hundred", "RCB's first IPL title"]

FITNESS = [
    ("2008–11", "Raw talent", "A gifted young batter who, by his own later admission, did not prioritise diet or conditioning."),
    ("2012", "The turning point", "After the 2012 IPL he publicly described looking in the mirror and committing to change his diet and training."),
    ("2013–15", "Strength & conditioning", "Gym-based strength work and cutting processed food; his running between wickets became a weapon."),
    ("2016–17", "Setting the standard", "As captain, fitness became non-negotiable; the Yo-Yo test emerged as a selection benchmark."),
    ("2018", "Diet shift", "He has said he moved to a vegetarian diet around 2018."),
    ("2019–26", "Longevity", "Remains one of the fittest players in world cricket into his late thirties, still playing ODIs and IPL."),
]
MINDSET = [
    ("Work ethic", "Known for extended net sessions and meticulous preparation before tours."),
    ("Competitive spirit", "Openly emotional and intense; he describes competition as what drives him."),
    ("Consistency", "Five calendar years with 1,000+ ODI runs; 86 international centuries."),
    ("Professionalism", "Credited by team-mates with raising standards of fitness and intent in the Indian dressing room."),
]

JERSEYS = [
    ("Number 18", "All formats", "2008–present", "Worn since his U19 days. Kohli has spoken of its personal significance; his father passed away on 18 December 2006.", ["#0b1a3a", "#d4af37"]),
    ("2011 World Cup kit", "ODI", "2011", "Classic India blue with tricolour accents — the jersey of the title.", ["#1c5fb8", "#ff9933"]),
    ("2015 World Cup kit", "ODI", "2015", "Darker blue with tricolour piping.", ["#163a7a", "#ff9933"]),
    ("2019 orange away kit", "ODI", "2019", "Worn once, vs England at Edgbaston, under the ICC colour-clash rule.", ["#ff7a1a", "#0b2a66"]),
    ("2023 World Cup kit", "ODI", "2023", "Three shoulder stripes in tricolour on a deep blue base.", ["#0d3b8c", "#ff9933"]),
    ("2024 T20 World Cup kit", "T20I", "2024", "The jersey of his final T20I and the world title.", ["#0a2f7a", "#ff9933"]),
    ("Test whites", "Test", "2011–2025", "Whites with the BCCI crest; the number 18 on his back from the 2019 introduction of names and numbers in Tests.", ["#f5f5f5", "#0b2a66"]),
    ("RCB red & gold", "IPL", "2008–present", "The franchise's colours evolved from gold-red to deep red & black, with a blue accent after the 2024 rebrand to Royal Challengers Bengaluru.", ["#d11920", "#d4af37"]),
    ("RCB Go Green", "IPL", "2011–present", "Worn for one home game a season to promote environmental awareness.", ["#1f7a3a", "#d4af37"]),
]

DOMESTIC = [
    ("2006", "First-class debut", "Delhi vs Tamil Nadu, Ranji Trophy, November 2006."),
    ("2006", "90 vs Karnataka", "Batted the day after his father's death to help save the match for Delhi."),
    ("2008", "U19 World Cup", "Captained India to the title in Malaysia."),
    ("2008–09", "List A & T20 for Delhi", "Played Vijay Hazare and Syed Mushtaq Ali Trophy matches for Delhi before becoming a full-time international."),
    ("2025", "Ranji return", "Returned to the Ranji Trophy for Delhi vs Railways in January 2025, his first match in the competition in over a decade."),
    ("2025–26", "Vijay Hazare return", "Played for Delhi in the 2025–26 Vijay Hazare Trophy, as reported, including a century against Andhra."),
]

VENUE_COUNTRY = {
    "Adelaide": "Australia", "Melbourne": "Australia", "Sydney": "Australia", "Perth": "Australia", "Hobart": "Australia", "Canberra": "Australia",
    "Johannesburg": "South Africa", "Centurion": "South Africa", "Durban": "South Africa", "Cape Town": "South Africa",
    "Wellington": "New Zealand", "Napier": "New Zealand", "Galle": "Sri Lanka", "Colombo": "Sri Lanka", "Hambantota": "Sri Lanka", "Pallekele": "Sri Lanka",
    "Antigua": "West Indies", "North Sound": "West Indies", "Port of Spain": "West Indies", "Kingston": "West Indies", "Gros Islet": "West Indies",
    "Birmingham": "England", "Nottingham": "England", "Cardiff": "Wales", "London": "England",
    "Dhaka": "Bangladesh", "Mirpur": "Bangladesh", "Fatullah": "Bangladesh", "Chattogram": "Bangladesh", "Harare": "Zimbabwe", "Dubai": "UAE",
}


def venue_country(venue, home_away):
    if home_away == "Home":
        return "India"
    for k, v in VENUE_COUNTRY.items():
        if k in venue:
            return v
    return "Other"


def build_centuries():
    raw = json.loads((Path(__file__).parent / "data" / "centuries_wiki.json").read_text())
    raw.sort(key=lambda x: (x["date"], x["innings"]))
    out = []
    for i, c in enumerate(raw, 1):
        balls = round(c["runs"] * 100 / c["strike_rate"]) if c["strike_rate"] else KNOWN_TEST_BALLS.get(c["date"])
        fs = KNOWN_BOUNDARIES.get(c["date"], (None, None))
        score = f"{c['runs']}{'*' if c['not_out'] else ''}"
        out.append({
            "id": f"ton-{c['format'].lower()}-{c['format_no']}", "overall_no": i, **c, "score": score, "balls": balls,
            "strike_rate": c["strike_rate"] or (round(c["runs"] * 100 / balls, 2) if balls else None),
            "fours": fs[0], "sixes": fs[1], "year": int(c["date"][:4]), "country": venue_country(c["venue"], c["home_away"]),
            "won": c["result"].startswith("Won"), "chasing": c["format"] != "Test" and c["innings"] == 2,
            "competition": COMPETITION.get(c["date"], "Test series" if c["format"] == "Test" else "Bilateral series"),
            "story": CENTURY_STORIES.get(c["date"], ""),
            "title": f"{score} vs {c['opponent']}", "subtitle": f"{c['format']} · {c['venue']} · {c['date'][:4]}", "route": "/centuries",
        })
    return out


def slug(s):
    return "".join(ch.lower() if ch.isalnum() else "-" for ch in s).strip("-")


def build_all():
    tons = build_centuries()
    fifties = []
    for f in FIFTIES:
        fmt, runs, balls, no, opp, venue, date, tour, res, chase, ctx = f
        score = f"{runs}{'*' if no else ''}"
        fifties.append({"id": f"inn-{date}-{fmt.lower()}", "format": fmt, "runs": runs, "balls": balls, "not_out": no, "score": score,
                        "strike_rate": round(runs * 100 / balls, 2) if balls else None, "opponent": opp, "venue": venue, "date": date,
                        "year": int(date[:4]), "competition": tour, "result": res, "won": res.startswith("Won"), "chasing": chase, "context": ctx,
                        "kind": "fifty" if 50 <= runs < 100 else "landmark", "title": f"{score} vs {opp}", "subtitle": f"{fmt} · {tour}", "route": "/half-centuries"})
    innings = [{**{k: t[k] for k in ("format", "runs", "balls", "not_out", "score", "strike_rate", "opponent", "venue", "date", "year", "competition", "result", "won", "chasing", "fours", "sixes", "source")},
                "id": t["id"].replace("ton", "inn"), "kind": "century", "context": t["story"], "title": t["title"], "subtitle": t["subtitle"], "route": "/matches"} for t in tons]
    innings += [{**f, "id": f["id"] + "-m", "route": "/matches"} for f in fifties]
    innings.sort(key=lambda x: x["date"], reverse=True)

    seasons = []
    for y, m, r, a, sr, hs, h, f, cap, res, oc in IPL_SEASONS:
        seasons.append({"id": f"ipl-{y}", "year": y, "matches": m, "runs": r, "average": a, "strike_rate": sr, "highest": hs, "hundreds": h, "fifties": f,
                        "captain": cap, "rcb_result": res, "orange_cap_rank": oc, "highlight": IPL_HIGHLIGHTS.get(y, ""), "champion": "CHAMPIONS" in res,
                        "title": f"IPL {y}", "subtitle": f"{r} runs · {res}", "route": f"/rcb/season/{y}"})

    def rows(items, keys, prefix, title_key, route, sub=None):
        out = []
        for idx, it in enumerate(items):
            d = dict(zip(keys, it))
            d["id"] = f"{prefix}-{idx + 1}-{slug(str(d[title_key]))[:30]}"
            d["title"] = str(d[title_key])
            d["subtitle"] = sub(d) if sub else ""
            d["route"] = route
            out.append(d)
        return out

    return {
        "profile": [PROFILE],
        "formats": FORMATS,
        "captaincy": CAPTAINCY,
        "captaincy_series": rows(CAPTAINCY_SERIES and [tuple(x.values()) for x in CAPTAINCY_SERIES], ["year", "title", "detail"], "cs", "title", "/captaincy"),
        "timeline": [{**t, "subtitle": t["summary"][:90]} for t in TIMELINE],
        "bio_sections": BIO_SECTIONS,
        "family": FAMILY,
        "ipl_seasons": seasons,
        "centuries": tons,
        "fifties": fifties,
        "innings": innings,
        "awards": rows(AWARDS, ["award", "year", "organization", "achievement", "category"], "aw", "award", "/awards", lambda d: f"{d['organization']} · {d['year']}"),
        "records": rows(RECORDS, ["record", "value", "format", "competition", "year", "explanation", "status", "category"], "rec", "record", "/records", lambda d: f"{d['value']} · {d['status']}"),
        "tournaments": rows(TOURNAMENTS, ["type", "year", "host", "matches", "runs", "highest", "average", "strike_rate", "hundreds", "fifties", "team_result", "key", "awards"], "tour", "type", "/world-cups", lambda d: f"{d['year']} · {d['team_result']}"),
        "iconic": rows(ICONIC, ["name", "format", "runs", "balls", "not_out", "opponent", "venue", "date", "competition", "result", "context", "why", "link"], "ico", "name", "/iconic", lambda d: f"{d['competition']} · {d['date'][:4]}"),
        "partnerships": rows(PARTNERSHIPS, ["partner", "runs", "format", "match", "opponent", "venue", "year", "context", "result"], "pt", "partner", "/partnerships", lambda d: f"{d['runs']} vs {d['opponent']} · {d['year']}"),
        "videos": rows(VIDEOS, ["title_text", "channel", "category", "url", "video_id"], "vid", "title_text", "/videos", lambda d: d["channel"]),
        "gallery": [{"id": f"img-{k}", "caption": p["caption"], "category": p["category"], "credit": p["credit"], "url": p["src"], "page": p["page"], "title": p["caption"], "subtitle": p["category"], "route": "/gallery"}
                    for k, p in json.loads((Path(__file__).parent / "data" / "photos.json").read_text()).items()],
        "quiz": rows(QUIZ, ["category", "question", "options", "answer", "explain"], "q", "question", "/quiz"),
        "fitness": rows(FITNESS, ["period", "heading", "detail"], "fit", "heading", "/fitness"),
        "mindset": rows(MINDSET, ["heading", "detail"], "mind", "heading", "/fitness"),
        "jerseys": rows(JERSEYS, ["name", "format", "years", "detail", "colors"], "jer", "name", "/jerseys"),
        "domestic": rows(DOMESTIC, ["year", "heading", "detail"], "dom", "heading", "/domestic"),
        "meta": [{"id": "meta", "data_updated": DATA_UPDATED, "sources": SOURCES, "timeline_challenge": TIMELINE_CHALLENGE, "images": GEN_IMAGES}],
    }
