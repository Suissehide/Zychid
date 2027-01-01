import { ROLES, type Role } from './match'

/**
 * Où chaque champion se joue. Riot ne publie que des classes (mage, tank…), pas les
 * rôles : liste tenue à la main, à jour au patch 16.24. Un champion absent compte
 * pour tous les rôles, en attendant d'être ajouté.
 */
const PLAYED_IN: Record<number, Role[]> = {
  // Aatrox
  266: ['TOP', 'JUNGLE'],
  // Ahri
  103: ['MIDDLE'],
  // Akali
  84: ['TOP', 'MIDDLE'],
  // Akshan
  166: ['MIDDLE'],
  // Alistar
  12: ['UTILITY'],
  // Ambessa
  799: ['TOP', 'JUNGLE'],
  // Amumu
  32: ['JUNGLE', 'UTILITY'],
  // Anivia
  34: ['MIDDLE'],
  // Annie
  1: ['MIDDLE', 'UTILITY'],
  // Aphelios
  523: ['BOTTOM'],
  // Ashe
  22: ['BOTTOM'],
  // Aurelion Sol
  136: ['MIDDLE'],
  // Aurora
  893: ['TOP', 'MIDDLE'],
  // Azir
  268: ['MIDDLE'],
  // Bard
  432: ['UTILITY'],
  // Bel'Veth
  200: ['JUNGLE'],
  // Blitzcrank
  53: ['UTILITY'],
  // Brand
  63: ['UTILITY'],
  // Braum
  201: ['UTILITY'],
  // Briar
  233: ['JUNGLE'],
  // Caitlyn
  51: ['BOTTOM'],
  // Camille
  164: ['TOP'],
  // Cassiopeia
  69: ['TOP', 'MIDDLE'],
  // Cho'Gath
  31: ['TOP'],
  // Corki
  42: ['MIDDLE', 'BOTTOM'],
  // Darius
  122: ['TOP'],
  // Diana
  131: ['JUNGLE', 'MIDDLE'],
  // Dr. Mundo
  36: ['TOP', 'JUNGLE'],
  // Draven
  119: ['BOTTOM'],
  // Ekko
  245: ['JUNGLE', 'MIDDLE'],
  // Elise
  60: ['JUNGLE', 'UTILITY'],
  // Evelynn
  28: ['JUNGLE'],
  // Ezreal
  81: ['BOTTOM'],
  // Fiddlesticks
  9: ['JUNGLE', 'UTILITY'],
  // Fiora
  114: ['TOP'],
  // Fizz
  105: ['MIDDLE'],
  // Galio
  3: ['MIDDLE', 'UTILITY'],
  // Gangplank
  41: ['TOP'],
  // Garen
  86: ['TOP'],
  // Gnar
  150: ['TOP'],
  // Gragas
  79: ['TOP', 'JUNGLE'],
  // Graves
  104: ['JUNGLE'],
  // Gwen
  887: ['TOP', 'JUNGLE'],
  // Hecarim
  120: ['JUNGLE'],
  // Heimerdinger
  74: ['TOP', 'MIDDLE'],
  // Hwei
  910: ['MIDDLE', 'UTILITY'],
  // Illaoi
  420: ['TOP'],
  // Irelia
  39: ['TOP', 'MIDDLE'],
  // Ivern
  427: ['JUNGLE'],
  // Janna
  40: ['UTILITY'],
  // Jarvan IV
  59: ['JUNGLE'],
  // Jax
  24: ['TOP', 'JUNGLE'],
  // Jayce
  126: ['TOP', 'MIDDLE'],
  // Jhin
  202: ['BOTTOM'],
  // Jinx
  222: ['BOTTOM'],
  // K'Sante
  897: ['TOP'],
  // Kai'Sa
  145: ['BOTTOM'],
  // Kalista
  429: ['BOTTOM'],
  // Karma
  43: ['UTILITY'],
  // Karthus
  30: ['JUNGLE'],
  // Kassadin
  38: ['MIDDLE'],
  // Katarina
  55: ['MIDDLE'],
  // Kayle
  10: ['TOP', 'MIDDLE'],
  // Kayn
  141: ['JUNGLE'],
  // Kennen
  85: ['TOP'],
  // Kha'Zix
  121: ['JUNGLE'],
  // Kindred
  203: ['JUNGLE'],
  // Kled
  240: ['TOP'],
  // Kog'Maw
  96: ['BOTTOM'],
  // LeBlanc
  7: ['MIDDLE'],
  // Lee Sin
  64: ['JUNGLE'],
  // Leona
  89: ['UTILITY'],
  // Lillia
  876: ['JUNGLE'],
  // Lissandra
  127: ['MIDDLE'],
  // Locke
  805: ['MIDDLE'],
  // Lucian
  236: ['BOTTOM'],
  // Lulu
  117: ['UTILITY'],
  // Lux
  99: ['MIDDLE', 'UTILITY'],
  // Malphite
  54: ['TOP', 'JUNGLE'],
  // Malzahar
  90: ['MIDDLE'],
  // Maokai
  57: ['TOP', 'UTILITY'],
  // Master Yi
  11: ['JUNGLE'],
  // Mel
  800: ['MIDDLE', 'BOTTOM', 'UTILITY'],
  // Milio
  902: ['UTILITY'],
  // Miss Fortune
  21: ['BOTTOM'],
  // Wukong
  62: ['TOP', 'JUNGLE'],
  // Mordekaiser
  82: ['TOP'],
  // Morgana
  25: ['UTILITY'],
  // Naafiri
  950: ['JUNGLE', 'MIDDLE'],
  // Nami
  267: ['UTILITY'],
  // Nasus
  75: ['TOP'],
  // Nautilus
  111: ['UTILITY'],
  // Neeko
  518: ['MIDDLE', 'UTILITY'],
  // Nidalee
  76: ['JUNGLE'],
  // Nilah
  895: ['BOTTOM'],
  // Nocturne
  56: ['JUNGLE'],
  // Nunu & Willump
  20: ['JUNGLE'],
  // Olaf
  2: ['TOP', 'JUNGLE'],
  // Orianna
  61: ['MIDDLE'],
  // Ornn
  516: ['TOP'],
  // Pantheon
  80: ['TOP', 'JUNGLE', 'MIDDLE', 'UTILITY'],
  // Poppy
  78: ['TOP', 'JUNGLE', 'UTILITY'],
  // Pyke
  555: ['UTILITY'],
  // Qiyana
  246: ['JUNGLE', 'MIDDLE'],
  // Quinn
  133: ['TOP'],
  // Rakan
  497: ['UTILITY'],
  // Rammus
  33: ['JUNGLE'],
  // Rek'Sai
  421: ['JUNGLE'],
  // Rell
  526: ['UTILITY'],
  // Renata Glasc
  888: ['UTILITY'],
  // Renekton
  58: ['TOP'],
  // Rengar
  107: ['JUNGLE'],
  // Riven
  92: ['TOP'],
  // Rumble
  68: ['TOP'],
  // Ryze
  13: ['TOP', 'MIDDLE'],
  // Samira
  360: ['BOTTOM'],
  // Sejuani
  113: ['JUNGLE'],
  // Senna
  235: ['BOTTOM', 'UTILITY'],
  // Seraphine
  147: ['UTILITY'],
  // Sett
  875: ['TOP'],
  // Shaco
  35: ['JUNGLE', 'UTILITY'],
  // Shen
  98: ['TOP'],
  // Shyvana
  102: ['JUNGLE'],
  // Singed
  27: ['TOP'],
  // Sion
  14: ['TOP'],
  // Sivir
  15: ['BOTTOM'],
  // Skarner
  72: ['JUNGLE'],
  // Smolder
  901: ['TOP', 'MIDDLE', 'BOTTOM'],
  // Sona
  37: ['UTILITY'],
  // Soraka
  16: ['UTILITY'],
  // Swain
  50: ['MIDDLE', 'BOTTOM', 'UTILITY'],
  // Sylas
  517: ['JUNGLE', 'MIDDLE'],
  // Syndra
  134: ['MIDDLE'],
  // Tahm Kench
  223: ['TOP', 'UTILITY'],
  // Taliyah
  163: ['JUNGLE', 'MIDDLE'],
  // Talon
  91: ['JUNGLE', 'MIDDLE'],
  // Taric
  44: ['UTILITY'],
  // Teemo
  17: ['TOP'],
  // Thresh
  412: ['UTILITY'],
  // Tristana
  18: ['MIDDLE', 'BOTTOM'],
  // Trundle
  48: ['TOP', 'JUNGLE'],
  // Tryndamere
  23: ['TOP'],
  // Twisted Fate
  4: ['MIDDLE'],
  // Twitch
  29: ['BOTTOM'],
  // Udyr
  77: ['TOP', 'JUNGLE'],
  // Urgot
  6: ['TOP'],
  // Varus
  110: ['BOTTOM'],
  // Vayne
  67: ['TOP', 'BOTTOM'],
  // Veigar
  45: ['MIDDLE'],
  // Vel'Koz
  161: ['MIDDLE', 'UTILITY'],
  // Vex
  711: ['MIDDLE'],
  // Vi
  254: ['JUNGLE'],
  // Viego
  234: ['JUNGLE'],
  // Viktor
  112: ['MIDDLE'],
  // Vladimir
  8: ['TOP', 'MIDDLE'],
  // Volibear
  106: ['TOP', 'JUNGLE'],
  // Warwick
  19: ['TOP', 'JUNGLE'],
  // Xayah
  498: ['BOTTOM'],
  // Xerath
  101: ['MIDDLE', 'UTILITY'],
  // Xin Zhao
  5: ['JUNGLE'],
  // Yasuo
  157: ['TOP', 'MIDDLE', 'BOTTOM'],
  // Yone
  777: ['TOP', 'MIDDLE'],
  // Yorick
  83: ['TOP'],
  // Yunara
  804: ['BOTTOM'],
  // Yuumi
  350: ['UTILITY'],
  // Zaahen
  904: ['TOP', 'JUNGLE'],
  // Zac
  154: ['JUNGLE'],
  // Zed
  238: ['JUNGLE', 'MIDDLE'],
  // Zeri
  221: ['BOTTOM'],
  // Ziggs
  115: ['MIDDLE', 'BOTTOM'],
  // Zilean
  26: ['UTILITY'],
  // Zoe
  142: ['MIDDLE'],
  // Zyra
  143: ['UTILITY'],
}

export const isPlayedIn = (championId: number, role: Role) =>
  (PLAYED_IN[championId] ?? ROLES).includes(role)
