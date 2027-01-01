import json
V = {
 'postit-glue': ("The Post-it Note Was a Glue That Failed 📝", "His Glue Didn't Stick. 3M Sold It Anyway", "FAILED GLUE → POST-IT", "how was the post it note invented",
   "In 1968, 3M scientist Spencer Silver made a glue that barely stuck. Years later, coworker Art Fry used it to keep bookmarks in his choir book, and in 1980 Post-it Notes went on sale across the US.",
   ["post it note invention", "spencer silver", "art fry", "3m history", "accidental inventions", "invention history", "history shorts"], "Wikipedia: Post-it Note; Spencer Silver; Art Fry. 3M company history page."),
 'microwave-candy': ("A Melted Candy Bar Invented the Microwave 🍫", "The First Microwave Weighed 750 Pounds", "CANDY BAR → MICROWAVE", "how was the microwave invented",
   "In 1945, Raytheon engineer Percy Spencer noticed a candy bar melting in his pocket next to a magnetron. Popcorn and an egg followed. The first microwave oven, the Radarange, went on sale in 1947 — almost six feet tall and about 750 pounds.",
   ["microwave invention", "percy spencer", "radarange", "raytheon", "accidental inventions", "invention history", "history shorts"], "Wikipedia: Percy Spencer; Microwave oven (History). Smithsonian Magazine, microwave history."),
 'velcro-burrs': ("A Dog Covered in Burrs Invented Velcro 🐕", "1941: A Dog Walk Changed Shoes Forever", "BURRS → VELCRO", "how was velcro invented",
   "In 1941, George de Mestral came home from a walk in the Alps with burrs stuck to his dog. Under a microscope he saw tiny hooks catching loops. He copied it — hooks and loops — named it from velours + crochet, and patented it in 1955. NASA later used it in space.",
   ["velcro invention", "george de mestral", "hook and loop", "biomimicry", "accidental inventions", "invention history", "history shorts"], "Wikipedia: George de Mestral; Velcro. Velcro company history."),
 'pet-rock': ("He Sold Rocks as Pets… and Got Rich 🪨", "He Sold 1 Million Rocks for $3.95", "A ROCK. AS A PET.", "pet rock story",
   "In 1975, Gary Dahl joked that a rock was the perfect pet. Then he sold them — in a box with air holes and a training manual — for $3.95 each. Over a million sold in about six months before the craze ended.",
   ["pet rock", "gary dahl", "1970s fads", "crazy business ideas", "business history", "history shorts"], "Wikipedia: Pet Rock; Gary Dahl. New York Times obituary of Gary Dahl (2015)."),
 'bubble-wrap': ("Bubble Wrap Was Supposed to Be Wallpaper 🫧", "1957: Bubble Wallpaper Flopped", "BUBBLE WRAP = WALLPAPER?", "bubble wrap was invented as wallpaper",
   "In 1957, Al Fielding and Marc Chavannes sealed two shower curtains together and tried to sell the result as textured wallpaper. Nobody bought it, greenhouses flopped too, until IBM needed to ship its new computer. Today there's a Bubble Wrap Appreciation Day.",
   ["bubble wrap history", "sealed air", "al fielding", "marc chavannes", "failed inventions", "invention history", "history shorts"], "Wikipedia: Bubble wrap; Sealed Air. Smithsonian Magazine, history of bubble wrap."),
 'cookie-deal': ("She Traded the Chocolate Chip Cookie for Chocolate 🍪", "The Chocolate Chip Cookie Deal", "COOKIE → FREE CHOCOLATE", "who invented the chocolate chip cookie",
   "Around 1938, Ruth Wakefield of the Toll House Inn mixed chopped Nestlé chocolate into cookie dough. The recipe spread, Nestlé printed it on its bars, and she reportedly got free chocolate for life.",
   ["chocolate chip cookie history", "ruth wakefield", "toll house", "nestle", "food history", "history shorts"], "Wikipedia: Ruth Graves Wakefield; Chocolate chip cookie. Nestlé Toll House history."),
 'frisbee-pie': ("The Frisbee Is Named After a Pie Company 🥧", "They Threw Empty Pie Tins 🥧", "PIE TIN → FRISBEE", "why is it called a frisbee",
   "College students in Connecticut threw empty tins from the Frisbie Pie Company. Fred Morrison made a plastic flying disc in 1948 and sold it to Wham-O in 1957, which renamed it the Frisbee.",
   ["frisbee history", "frisbie pie company", "fred morrison", "wham-o", "toy history", "history shorts"], "Wikipedia: Frisbee; Frisbie Pie Company; Walter Frederick Morrison."),
 'kitty-litter': ("A Neighbor Asked for Sand. He Invented Kitty Litter 🐈", "The $200 Million Bag of Dirt", "SAND → KITTY LITTER", "who invented kitty litter",
   "In 1947, Kay Draper asked her neighbor Ed Lowe for sand for her cat box. He gave her absorbent clay instead. Ed bagged it as Kitty Litter, and in 1990 sold his company for about $200 million.",
   ["kitty litter history", "ed lowe", "cat litter", "business history", "accidental inventions", "history shorts"], "Wikipedia: Edward Lowe; Cat litter. Edward Lowe Foundation history."),
 'bitcoin-pizza': ("He Paid 10,000 Bitcoin for 2 Pizzas 🍕", "2 Pizzas, 10,000 Bitcoin", "2 PIZZAS = 10,000 ₿", "bitcoin pizza day story",
   "On May 22, 2010, programmer Laszlo Hanyecz paid 10,000 bitcoin — about $41 then — for two pizzas, the first known real-world bitcoin purchase. Those coins were later worth hundreds of millions of dollars.",
   ["bitcoin pizza day", "laszlo hanyecz", "bitcoin history", "crypto history", "history shorts"], "Wikipedia: Laszlo Hanyecz; Bitcoin (History). Original Bitcointalk forum thread, May 2010."),
 'red-paperclip': ("He Traded a Red Paperclip for a House 📎", "One Paperclip, 14 Trades, One House", "📎 → 🏠", "red paperclip trade for house",
   "In 2006, Kyle MacDonald started with one red paperclip. Fourteen trades later — a fish pen, a snowmobile, an afternoon with Alice Cooper, a movie role — the town of Kipling, Saskatchewan traded him a house.",
   ["one red paperclip", "kyle macdonald", "trade up", "kipling saskatchewan", "internet history", "history shorts"], "Wikipedia: One red paperclip; Kyle MacDonald. oneredpaperclip blog archive."),
}
Q = {'postit-glue': 'A failed glue... or the most useful mistake ever made?', 'microwave-candy': 'Lucky accident... or the best snack break in history?', 'velcro-burrs': 'Just a messy dog... or the best walk ever taken?',
 'pet-rock': 'Silly joke... or the smartest business idea ever?', 'bubble-wrap': 'Failed wallpaper... or the most satisfying invention ever?', 'cookie-deal': 'Great deal... or the worst deal in baking history?',
 'frisbee-pie': 'Pie trash... or the greatest toy ever?', 'kitty-litter': 'Lucky neighbor... or the smartest bag of dirt ever sold?', 'bitcoin-pizza': 'Worst purchase ever... or the pizza that made bitcoin real?', 'red-paperclip': 'Lucky trader... or the best deal ever made?'}
out = {}
for p, (t1, t2, thumb, query, desc, tags, src) in V.items():
    full = f"{desc}\n\n{Q[p]} Tell me in the comments 👇\n\n#Shorts #history #inventions"
    open(f'/home/user/{p}/PACKAGE.md', 'w').write(f"# {p}\n\n**Title:** {t1} #Shorts\n**A/B title:** {t2} #Shorts\n**Thumbnail text:** {thumb}\n**Search target:** \"{query}\"\n\n## Description\n{full}\n\n## Tags\n{', '.join(tags)}\n")
    open(f'/home/user/{p}/FACTS.md', 'w').write(f"# Sources — {p}\n{src}\nHedged in script where accounts vary (\"the story goes\", \"reportedly\", \"about\").\n")
    out[p] = dict(title=t1 + ' #Shorts', ab=t2 + ' #Shorts', desc=full, tags=tags, query=query)
json.dump(out, open('pkg.json', 'w'), indent=1)
print('ok', len(out))
