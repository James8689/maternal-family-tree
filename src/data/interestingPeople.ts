export type InterestingCategory = 'patriots' | 'founders' | 'builders' | 'paternal'

export interface InterestingPerson {
  id: string
  category: InterestingCategory
  hook: string
}

export const interestingCategories: { id: 'all' | InterestingCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'patriots', label: 'Patriots' },
  { id: 'founders', label: 'Adventurers' },
  { id: 'builders', label: 'Builders' },
  { id: 'paternal', label: "Dad's Side" },
]

export const interestingPeople: InterestingPerson[] = [
  {
    id: 'scott-alan-friedman',
    category: 'paternal',
    hook: 'Scott Alan Friedman founded GT Landscape Solutions in 1999 while still attending Linfield College, and grew it into a major commercial and residential landscape firm in the Willamette Valley.',
  },
  {
    id: 'roger-alan-friedman',
    category: 'paternal',
    hook: 'Roger Alan Friedman spent 15 years in hospitality management across Iowa, Florida, Ohio, and Oregon, then served 21 years at Northwest Senior and Disability Services and retired as Deputy Director.',
  },
  {
    id: 'joseph-emanuel-friedman',
    category: 'paternal',
    hook: 'Joseph Emanuel Friedman was named for his father Emanuel D. Friedman and his grandfather Joseph Emanuel Sidgmor. He lost his mother at age 12 and worked 54 hour weeks as a licensed Suffern pharmacist.',
  },
  {
    id: 'annie-regan',
    category: 'paternal',
    hook: 'Annie Regan Sidgmor was the matriarch of the Suffern, New York Sidgmor family. Born about 1844, she lived to age 96 and died in Suffern in 1941.',
  },
  {
    id: 'martin-regan',
    category: 'paternal',
    hook: 'Martin Regan and Bridget Fogarty were Irish Famine era immigrants from County Galway, Ireland, to Suffern, New York. Their daughter Bessie Regan left Suffern at age 16 in 1863 and sailed via the Isthmus of Panama to San Francisco.',
  },
  {
    id: 'william-wesley-bowman-jr',
    category: 'paternal',
    hook: 'William Wesley Bowman Jr., born January 11, 1874, married Ella S. Scales on April 14, 1895 in Port Jervis. They were a Suffern Erie Railroad family at 16 Antrim Ave, and after the 1918 flu took their daughter Mildred they helped raise her orphaned infant son.',
  },
  {
    id: 'herman-starr',
    category: 'paternal',
    hook: 'Herman Starr started at Warner Bros. in 1920 as an accountant and rose to Vice President of Warner Bros. Pictures and President of Music Publishers Holding Corporation, Warner Bros. music publishing company, earning a reputation as the strong man on the ASCAP board.',
  },
  {
    id: 'sylvan-wolfsheim',
    category: 'paternal',
    hook: 'Sylvan M. Wolfsheim, born December 1, 1892, rose from traveling salesman to president of Wolfsheim and Sachs by 1930, and the family lived at 211 Central Park West, The Beresford.',
  },
  {
    id: 'louis-wolfsheim',
    category: 'paternal',
    hook: 'Louis Wolfsheim apprenticed with Ludwig Lehman, founded his Maiden Lane jewelry case business in May 1888, and later partnered with Elkan M. Sachs as Wolfsheim and Sachs.',
  },
  {
    id: 'anthonis-jansen-van-salee-1607',
    category: 'founders',
    hook: 'Known in early New Amsterdam records as Anthony the Turk, he arrived in 1630 and became one of the earliest and wealthiest landholders in Gravesend and Brooklyn, with a 200 acre patent across from Coney Island.',
  },
  {
    id: 'jan-janszoon-van-haarlem-1570',
    category: 'founders',
    hook: 'A Dutch mariner captured in 1618, he became Murat Reis the Younger and later Grand Admiral of the Corsair Republic of Sale. Historians regard him as the probable father of Anthony Jansen van Salee, and that parentage is marked probable.',
  },
  {
    id: 'jan-frederickse-blauw-1649',
    category: 'founders',
    hook: 'Baptized in Recife, Dutch Brazil, on August 1, 1649, he crossed the Atlantic as a child after the fall of Dutch Brazil and later became an early settler of Blawenburg in Somerset County, New Jersey.',
  },
  {
    id: 'hendrick-gulick',
    category: 'founders',
    hook: 'A Dutch seaman from Nes on the Frisian island of Ameland, he was in New Amsterdam by May 11, 1653, when he stood as a baptismal sponsor, and his son Jochem became the progenitor of the American Gulick line.',
  },
  {
    id: 'roger-lane-1569',
    category: 'founders',
    hook: 'An apothecary of Hereford, England, born about 1569, he is the earliest confirmed ancestor in this maternal tree. His widow Beatrice received administration of his estate in 1603.',
  },
  {
    id: 'ferdinand-gulick',
    category: 'patriots',
    hook: 'Private Ferdinand Gulick served six tours in the New Jersey Militia and Virginia troops, fought at Millstone Creek, and received Revolutionary War pension S.2586.',
  },
  {
    id: 'david-dailey',
    category: 'patriots',
    hook: 'Private David Dailey served with the Green Mountain Boys and at the Battle of Bennington, then in 1797 took his family down the Ohio River in a pirogue and became the first settler of Rome Township, Athens County, Ohio.',
  },
  {
    id: 'martin-luther-miller-1758',
    category: 'patriots',
    hook: 'Born in Heidelberg, Germany, in 1758, he enlisted in 1776 and served three years as a private and musician in Captain Cook\'s company of the 9th North Carolina Regiment.',
  },
  {
    id: 'john-j-blue-sr-1713',
    category: 'patriots',
    hook: 'John J. Blue Sr. furnished a horse to Virginia forces during the Revolution, earning DAR recognition as Ancestor A011540, and his 1791 Hampshire County will devised Fairfax Lot 27 to his son Uriah.',
  },
  {
    id: 'aquilla-lane-1753',
    category: 'patriots',
    hook: 'Aquilla Lane served as a private in the Virginia Militia, is DAR Patriot Ancestor A068550, and also served in the War of 1812 before dying in Jefferson County, Tennessee.',
  },
  {
    id: 'rev-tidence-lane-1724',
    category: 'patriots',
    hook: 'Rev. Tidence Lane Sr. led pioneer settlers into Tennessee and founded Buffalo Ridge Baptist Church, the first permanent church in Tennessee. He is DAR Patriot Ancestor A068802.',
  },
  {
    id: 'william-glenn-horrall-1757',
    category: 'patriots',
    hook: 'Private William Glenn Horrall Jr. served in Virginia units from 1776 to 1781, received pension S17472, and later helped found Bethel Methodist Church in Daviess County, Indiana, in 1815.',
  },
  {
    id: 'william-gulick-1794',
    category: 'founders',
    hook: 'William Gulick served 54 days in the War of 1812 under Captain Jonathan Pugh in the Virginia Militia, then moved to Madison County, Ohio, where he died in 1853.',
  },
  {
    id: 'doctor-preston-franklin-hancock',
    category: 'founders',
    hook: 'Doc Hancock served four years with the 42nd Regiment, Indiana Volunteer Infantry in the Civil War, and died in 1911 on a train near Denver while returning to Indiana from Oregon.',
  },
  {
    id: 'thomas-spicer-jones',
    category: 'founders',
    hook: 'Thomas Spicer Jones served in Captain Fisher\'s Company of the 76th Regiment Enrolled Missouri Militia and survived a July 1864 bushwhacker ambush near Carthage.',
  },
  {
    id: 'hector-miguel-varela',
    category: 'builders',
    hook: 'CWO Hector Miguel Varela enlisted as a Private in San Juan on January 8, 1945, Army Serial Number 30441230, with the civilian job of stenographer and typist, and later rose to Chief Warrant Officer.',
  },
  {
    id: 'jim-gulick',
    category: 'builders',
    hook: 'Jim Gulick met Myrna Iris Varela in high school in Puerto Rico, married her there, and with Myrna built 18 Chalet Restaurants, Keystone Granite, and West Hills Vineyards in Salem, Oregon.',
  },
  {
    id: 'myrna-varela',
    category: 'builders',
    hook: 'Myrna Iris Varela met Jim Gulick in Puerto Rico, finished her elementary education degree after they married, and with Jim built 18 Chalet Restaurants, Keystone Granite, and West Hills Vineyards in Salem.',
  },
]
