/** @fileoverview Generated native runtime; rebuild with scripts/build-native.mjs. See vendor/THIRD_PARTY_NOTICES.md. */
(()=>{function Xr(n,e,t){if(!Number.isSafeInteger(n)||n<0||n>8191||!Number.isInteger(e)||!Number.isInteger(t)||e<16||t!==e||e>4096||e%16!==0)throw new RangeError("Invalid native inventory icon or sprite dimensions");let i=n%256,r=i%16,s=Math.floor(i/16),o=e/16;return Object.freeze({layer:Math.floor(n/256),index:i,column:r,row:s,x:r*o,y:s*o,width:o,height:o})}function rl(n,e){let t=/(?:^|_)CONSOLE(?:_|$)/.test(n.typeName??""),i=n.logicBlock===!0&&!t&&n.id!==479;return e==="logic"?i:e==="outputs"?n.lightSource===!0||n.door===!0||n.id===479||/(?:^|_)RAIL(?:_|$)/.test(n.typeName??"")||n.canActivate===!0&&!i:e==="all"}var Uv=64*1024*1024;function Tn(n){return`${n.x},${n.y},${n.z}`}var si=new Map;for(let n of[1,2,3,4,5,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,34,35,36,37,38,39,41,42,43,44,45,47,49,50,51,52,53,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,89,90,91,92,94,110,111,112,113,115,116,117,118,119,120,121,122,123,124,125,126,127,134,138,139,140,141,143,145,151,153,155,157,159,161,163,165,167,168,171,173,177,179,181,203,205,207,211,212,213,215,216,217,218,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,247,248,249,250,251,252,253,254,257,258,259,260,261,263,264,265,266,267,268,269,270,271,272,273,274,275,282,283,284,285,286,290,291,331,336,337,338,339,344,345,346,347,349,350,351,352,353,354,355,356,358,360,361,362,363,364,365,366,390,405,406,407,408,409,410,411,412,413,414,415,426,431,436,438,440,442,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,468,469,470,471,472,473,474,475,478,479,496,497,498,507,512,517,522,527,532,537,542,543,544,545,589,591,593,598,603,608,613,618,623,628,633,638,643,654,655,656,657,658,659,660,661,666,667,668,670,671,672,677,680,681,682,683,684,685,686,687,688,689,690,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,823,828,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,868,873,878,883,888,890,891,892,893,894,895,896,897,898,899,900,901,902,907,912,917,922,924,925,926,927,928,929,930,931,932,933,934,935,936,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,978,979,980,981,982,983,985,986,987,988,989,990,991,995,996,997,998,1002,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1019,1020,1021,1022,1023,1024,1025,1026,1027,1031,1032,1033,1034,1035,1036,1037,1042,1043,1044,1045,1046,1047,1048,1049,1050,1055,1056,1057,1058,1059,1060,1061,1062,1063,1064,1066,1067,1068,1069,1070,1071,1072,1073,1074,1075,1076,1077,1078,1079,1080,1084,1085,1086,1088,1089,1090,1091,1092,1093,1094,1095,1096,1097,1098,1099,1100,1101,1102,1110,1111,1112,1113,1114,1115,1117,1118,1119,1123,1124,1125,1126,1127,1128,1129,1131,1147,1148,1149,1150,1154,1155,1156,1158,1162,1163,1164,1165,1170,1171,1172,1173,1178,1179,1180,1181,1186,1187,1188,1189,1194,1195,1196,1197,1201,1202,1203,1204,1209,1210,1211,1212,1217,1218,1219,1220,1225,1226,1227,1228,1233,1234,1235,1236,1240,1241,1242,1264,1265,1266,1267,1272,1273,1274,1275,1280,1281,1282,1283,1286,1452,1453,1454,1459,1460,1461,1462,1467,1468,1469,1470,1475,1476,1477,1478,1483,1484,1485,1486,1491,1492,1493,1494,1499,1500,1501,1502,1507,1508,1509,1510,1515,1516,1517,1518,1523,1524,1525,1526,1531,1532,1533,1534,1539,1540,1541,1542,1547,1548,1549,1550,1555,1556,1557,1558,1563,1564,1565,1566,1571,1572,1573,1574,1579,1580,1581,1582,1586,1587,1588,1592,1593,1594,1598,1599,1600,1604,1605,1606,1610,1611,1612,1616,1617,1618,1622,1623,1624,1628,1629,1630,1634,1635,1636,1640,1641,1642,1646,1647,1648,1652,1653,1654,1658,1659,1660,1664,1665,1666,1670,1671,1672,1676,1677,1678,1682,1683,1684,1688,1689,1690,1691,1692,1693,1694,1695,1696,1697,1698,1699,1702,1703,1704,1705,1706,1707,1708,1709,1710,1711,1712,1713,1714,1715,1716,1729,1730,1731,1732,1733,1734,1735,1736,1737,1738,1739,1740,1741,1742,1743,1744,1745,1746,1747,1748,1750,1760,1761,1762,1763,1767,1768,1769])si.set(n,0);for(let n of[208,219,262,293,294,295,296,297,298,299,300,301,311,312,313,314,315,316,317,318,319,329,427,432,437,439,441,443,444,508,513,518,523,528,533,538,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,590,592,594,599,604,609,614,619,624,629,634,639,644,673,674,675,676,691,819,824,829,869,874,879,884,903,908,913,918,940,1130,1151,1166,1174,1182,1190,1205,1213,1221,1229,1268,1276,1284,1458,1466,1474,1482,1490,1498,1506,1514,1522,1530,1538,1546,1554,1562,1570,1578,1717,1718,1719,1751,1752,1753,1754,1755,1756,1757,1758,1759])si.set(n,1);for(let n of[209,302,303,304,305,306,307,308,309,310,320,321,322,323,324,325,326,327,328,330,428,433,509,514,519,524,529,534,539,595,600,605,610,615,620,625,630,635,640,645,648,651,692,820,825,830,870,875,880,885,904,909,914,919,1167,1175,1183,1191,1206,1214,1222,1230,1249,1269,1277,1285,1457,1465,1473,1481,1489,1497,1505,1513,1521,1529,1537,1545,1553,1561,1569,1577,1585,1591,1597,1603,1609,1615,1621,1627,1633,1639,1645,1651,1657,1663,1669,1675,1681,1687,1720,1721,1722,1764,1770,1771,1772,1773,1774,1775,1776,1777])si.set(n,2);for(let n of[210,357,367,369,370,371,372,373,374,375,376,385,386,387,388,389,391,392,401,403,429,434,510,515,520,525,530,535,540,596,601,606,611,616,621,626,631,636,641,646,649,652,693,821,826,831,871,876,881,886,905,910,915,920,1152,1168,1176,1184,1192,1207,1215,1223,1231,1262,1270,1278,1456,1464,1472,1480,1488,1496,1504,1512,1520,1528,1536,1544,1552,1560,1568,1576,1584,1590,1596,1602,1608,1614,1620,1626,1632,1638,1644,1650,1656,1662,1668,1674,1680,1686,1700,1701,1723,1724,1725,1765,1786,1787,1788,1789,1790,1791])si.set(n,5);for(let n of[214,348,368,377,378,379,380,381,382,383,384,393,394,395,396,397,398,400,402,404,430,435,511,516,521,526,531,536,541,597,602,607,612,617,622,627,632,637,642,647,650,653,694,822,827,832,872,877,882,887,906,911,916,921,1153,1169,1177,1185,1193,1208,1216,1224,1232,1263,1271,1279,1455,1463,1471,1479,1487,1495,1503,1511,1519,1527,1535,1543,1551,1559,1567,1575,1583,1589,1595,1601,1607,1613,1619,1625,1631,1637,1643,1649,1655,1661,1667,1673,1679,1685,1726,1727,1728,1766,1778,1779,1780,1781,1782,1783,1784,1785])si.set(n,4);for(let n of[114,399,662,663,664,665,669,678,679,866,867,937,938,939,975,976,977,984,992,993,994,1e3,1001,1003,1004,1005,1006,1007,1028,1029,1030,1038,1039,1040,1041,1051,1052,1053,1054,1065,1081,1082,1083,1087,1103,1104,1105,1106,1107,1108,1109,1120,1121,1122,1132,1133,1134,1135,1136,1137,1138])si.set(n,6);for(let n of[93,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,142,144,146,150,152,154,156,158,160,162,164,166,170,172,174,178,180,182,186,190,194,198,202,204,238,239,240,241,242,243,244,245,246,278,279,280,281,340,341,342,343,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,499,500,501,502,503,504,505,506,546,547,889,923,999])si.set(n,3);var qr=[[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[-1,0,0],[1,0,0]],Vv=[qr,[[0,-2,2],[2,-2,0],[0,-2,-2],[-2,-2,0],[0,2,2],[-2,2,0],[0,2,-2],[2,2,0],[-2,0,2],[-2,0,-2],[2,0,2],[2,0,-2]],[[-1,-3,1],[-1,-3,-1],[1,-3,-1],[1,-3,1],[-1,3,1],[-1,3,-1],[1,3,-1],[1,3,1],[-1,1,-3],[1,1,-3],[1,-1,-3],[-1,-1,-3],[-1,-1,3],[-1,1,3],[1,1,3],[1,-1,3],[-3,-1,-1],[-3,1,-1],[-3,1,1],[-3,-1,1],[3,-1,-1],[3,1,-1],[3,1,1],[3,-1,1]],qr,[[-2,-2,2],[-2,-2,-2],[2,-2,-2],[2,-2,2],[-2,2,2],[-2,2,-2],[2,2,-2],[2,2,2]],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,1,1],[-1,1,-1],[1,1,-1],[1,1,1]],[0,1,3,2,4,5].flatMap((n,e)=>[[3,5,2,4],[1,5,0,4],[0,2,1,3]][e>>1].map(t=>qr[n].map((i,r)=>3*i+qr[t][r])))];var oo=Object.freeze([[122,"Plex Door"],[588,"Plex Door Wedge"],[589,"Glass Door"],[590,"Glass Door Wedge"],[591,"Blast Door"],[592,"Blast Door Wedge"],[659,"Forcefield (Red)"],[660,"Forcefield (Blue)"],[661,"Forcefield (Yellow)"],[673,"Forcefield (Red) Wedge"],[674,"Forcefield (Blue) Wedge"],[675,"Forcefield (Yellow) Wedge"],[842,"Plex Door 1/4"],[843,"Plex Door 1/2"],[844,"Plex Door 3/4"],[845,"Glass Door 1/4"],[846,"Glass Door 1/2"],[847,"Glass Door 3/4"],[848,"Blast Door 1/4"],[849,"Blast Door 1/2"],[850,"Blast Door 3/4"],[854,"Forcefield (Red) 1/4"],[855,"Forcefield (Red) 1/2"],[856,"Forcefield (Red) 3/4"],[857,"Forcefield (Blue) 1/4"],[858,"Forcefield (Blue) 1/2"],[859,"Forcefield (Blue) 3/4"],[860,"Forcefield (Yellow) 1/4"],[861,"Forcefield (Yellow) 1/2"],[862,"Forcefield (Yellow) 3/4"],[981,"Forcefield (Green) 1/4"],[982,"Forcefield (Green) 1/2"],[983,"Forcefield (Green) 3/4"],[1129,"Forcefield (Green)"],[1130,"Forcefield (Green) Wedge"],[1147,"Forcefield (Purple)"],[1148,"Forcefield (Purple) 1/4"],[1149,"Forcefield (Purple) 1/2"],[1150,"Forcefield (Purple) 3/4"],[1151,"Forcefield (Purple) Wedge"]].map(([n,e])=>Object.freeze({type:n,name:e,kind:"door",supported:!0,reason:"Electrical state of the six-face-connected door/forcefield collection; motion and collisions are not simulated."}))),Jv=new Set(oo.map(n=>n.type));var vh=37,ty=Math.floor(500/vh)+1,yh=Object.freeze([...oo,{type:405,name:"Activation module",kind:"activation",supported:!0,reason:""},{type:406,name:"Non-repeating delay",kind:"non-repeating-delay",supported:!0,reason:"One delegated pulse per signal lineage, released after 14 nominal server ticks."},{type:407,name:"Delay",kind:"delay",supported:!0,reason:"Ideal server-tick clock; latest delegated input replaces the pending input. Server load can change real latency."},{type:408,name:"AND",kind:"and",supported:!0,reason:""},{type:409,name:"OR",kind:"or",supported:!0,reason:""},{type:410,name:"NOT",kind:"not",supported:!0,reason:""},{type:411,name:"Area trigger",kind:"unsupported",supported:!1,reason:"Requires world-position and entity occupancy state."},{type:412,name:"Step-on trigger",kind:"unsupported",supported:!1,reason:"Requires collision and entity occupancy state."},{type:413,name:"Area trigger controller",kind:"unsupported",supported:!1,reason:"Requires native trigger collection state."},{type:479,name:"Display module",kind:"display",supported:!0,reason:"Raw text operations are simulated. Native 3D renders the result; physical block-data replacement is not simulated."},{type:662,name:"Rail Basic",kind:"unsupported",supported:!1,reason:"Track activation depends on a docked entity moving through the rail system."},{type:666,name:"Button",kind:"button",supported:!0,reason:"Rising input automatically resets after 14 nominal server ticks."},{type:667,name:"Flip-flop",kind:"flip-flop",supported:!0,reason:"Toggles on each received true event, not on a synthesized aggregate rising edge."},{type:668,name:"Wireless logic",kind:"unsupported",supported:!1,reason:"Cross-entity destinations and native signal lineage are not implemented."},{type:670,name:"Logic remote",kind:"unsupported",supported:!1,reason:"Requires remote-control destination metadata absent from the circuit document."},{type:672,name:"Rail Speed Controller",kind:"unsupported",supported:!1,reason:"Controls track speed using active linked activation modules; requires the rail/docking physics state."},{type:979,name:"Random signal",kind:"random",supported:!0,reason:"Seeded deterministic draw; the native game uses Math.random()."},{type:980,name:"Sensor",kind:"unsupported",supported:!1,reason:"Requires live ship and world telemetry plus sensor configuration."}].map(n=>Object.freeze(n))),ny=new Map(yh.map(n=>[n.type,n]));var _h=[["bottom","left","top","right"],["bottom","left","top","right"],["back","left","front","right"],["back","left","front","right"],["front","top","back","bottom"],["front","top","back","bottom"]],Mh={front:[0,0,1],back:[0,0,-1],bottom:[0,-1,0],top:[0,1,0],right:[1,0,0],left:[-1,0,0]};function al(n){let e=_h[Math.floor(n/4)][n%4],t=e==="left"?"right":e==="right"?"left":e;return{direction:t,vector:Mh[t].slice()}}var Sh=["texts","filters","production","productionLimits","fillUpFilters"],bh=["x","y","z"];var ll,cl;function wh(n){if(ll!==n){let e=new Map(n.blocks.map(i=>[Tn(i.position),i.id])),t=new Set([...Sh.flatMap(i=>n[i].map(r=>Tn(r.position))),...n.connections.flatMap(i=>[Tn(i.target),...i.controllers.map(r=>Tn(r.position))])]);ll=n,cl={occupied:e,reserved:t}}return cl}function ul(n,e,t){let i=n.readOnly(),{occupied:r,reserved:s}=wh(i),o=new Set(e),a=n.block(t).position,c=i.blocks.filter(l=>o.has(l.id)).map(({position:l})=>[l.x-a.x,l.y-a.y,l.z-a.z]);return l=>c.every(([u,d,h])=>{let m={x:l.x+u,y:l.y+d,z:l.z+h},x=Tn(m);return bh.every(g=>m[g]>=-32768&&m[g]<=32767)&&(o.has(r.get(x))||!r.has(x)&&!s.has(x))})}var Iy=Object.freeze([407,406,410,408,409,667,405,993,979]);var rn=Uint8Array,Ii=Uint16Array,Eh=Int32Array,dl=new rn([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),fl=new rn([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Th=new rn([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),pl=function(n,e){for(var t=new Ii(31),i=0;i<31;++i)t[i]=e+=1<<n[i-1];for(var r=new Eh(t[30]),i=1;i<30;++i)for(var s=t[i];s<t[i+1];++s)r[s]=s-t[i]<<5|i;return{b:t,r}},ml=pl(dl,2),gl=ml.b,Ah=ml.r;gl[28]=258,Ah[258]=28;var xl=pl(fl,0),Ch=xl.b,Ly=xl.r,co=new Ii(32768);for(lt=0;lt<32768;++lt)Fn=(lt&43690)>>1|(lt&21845)<<1,Fn=(Fn&52428)>>2|(Fn&13107)<<2,Fn=(Fn&61680)>>4|(Fn&3855)<<4,co[lt]=((Fn&65280)>>8|(Fn&255)<<8)>>1;var Fn,lt,xr=(function(n,e,t){for(var i=n.length,r=0,s=new Ii(e);r<i;++r)n[r]&&++s[n[r]-1];var o=new Ii(e);for(r=1;r<e;++r)o[r]=o[r-1]+s[r-1]<<1;var a;if(t){a=new Ii(1<<e);var c=15-e;for(r=0;r<i;++r)if(n[r])for(var l=r<<4|n[r],u=e-n[r],d=o[n[r]-1]++<<u,h=d|(1<<u)-1;d<=h;++d)a[co[d]>>c]=l}else for(a=new Ii(i),r=0;r<i;++r)n[r]&&(a[r]=co[o[n[r]-1]++]>>15-n[r]);return a}),yr=new rn(288);for(lt=0;lt<144;++lt)yr[lt]=8;var lt;for(lt=144;lt<256;++lt)yr[lt]=9;var lt;for(lt=256;lt<280;++lt)yr[lt]=7;var lt;for(lt=280;lt<288;++lt)yr[lt]=8;var lt,vl=new rn(32);for(lt=0;lt<32;++lt)vl[lt]=5;var lt;var Rh=xr(yr,9,1);var Ih=xr(vl,5,1),ao=function(n){for(var e=n[0],t=1;t<n.length;++t)n[t]>e&&(e=n[t]);return e},gn=function(n,e,t){var i=e/8|0;return(n[i]|n[i+1]<<8)>>(e&7)&t},lo=function(n,e){var t=e/8|0;return(n[t]|n[t+1]<<8|n[t+2]<<16)>>(e&7)},Ph=function(n){return(n+7)/8|0},ho=function(n,e,t){return(e==null||e<0)&&(e=0),(t==null||t>n.length)&&(t=n.length),new rn(n.subarray(e,t))};var Lh=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],nn=function(n,e,t){var i=new Error(e||Lh[n]);if(i.code=n,Error.captureStackTrace&&Error.captureStackTrace(i,nn),!t)throw i;return i},Dh=function(n,e,t,i){var r=n.length,s=i?i.length:0,o=r*8,a=!t,c=e.i,l=a||c!=2,u=e.f||0,d=e.p||0,h=e.b||0,m=e.l,x=e.d,g=e.m,p=e.n;if(!r||u&&!m)return a?new rn(0):t.subarray(0,e.b||0);a&&(t=new rn(r*3));var f=function(Oe){var ye=t.length;if(Oe>ye){var Pe=new rn(Math.max(ye*2,Oe));Pe.set(t),t=Pe}};do{if(!m){u=gn(n,d,1);var w=gn(n,d+1,3);if(d+=3,w)if(w==1)m=Rh,x=Ih,g=9,p=5;else if(w==2){var A=gn(n,d,31)+257,T=gn(n,d+10,15)+4,P=A+gn(n,d+5,31)+1;d+=14;for(var S=new rn(P),y=new rn(19),L=0;L<T;++L)y[Th[L]]=gn(n,d+L*3,7);d+=T*3;for(var W=ao(y),D=(1<<W)-1,G=xr(y,W,1),L=0;L<P;){var ee=G[gn(n,d,D)];d+=ee&15;var M=ee>>4;if(M<16)S[L++]=M;else{var U=0,z=0;for(M==16?(z=3+gn(n,d,3),d+=2,U=S[L-1]):M==17?(z=3+gn(n,d,7),d+=3):M==18&&(z=11+gn(n,d,127),d+=7);z--;)S[L++]=U}}var B=S.subarray(0,A),J=S.subarray(A);g=ao(B),p=ao(J),m=xr(B,g,1),x=xr(J,p,1)}else nn(1);else{var M=Ph(d)+4,E=n[M-4]|n[M-3]<<8,N=M+E;if(N>r){c&&nn(0);break}l&&f(h+E),t.set(n.subarray(M,Math.min(N,M+t.length-h)),h),e.b=h+=E,e.p=d=N*8,e.f=u;continue}if(d>o){c&&nn(0);break}}l&&f(h+131072);for(var te=(1<<g)-1,ie=(1<<p)-1,xe=d;;xe=d){var U=m[lo(n,d)&te],re=U>>4;if(d+=U&15,d>o){c&&nn(0);break}if(U||nn(2),re<256)t[h++]=re;else if(re==256){xe=d,m=null;break}else{var F=re-254;if(re>264){var L=re-257,X=dl[L];F=gn(n,d,(1<<X)-1)+gl[L],d+=X}var q=x[lo(n,d)&ie],j=q>>4;q||nn(3),d+=q&15;var J=Ch[j];if(j>3){var X=fl[j];J+=lo(n,d)&(1<<X)-1,d+=X}if(d>o){c&&nn(0);break}l&&f(h+131072);var me=h+F;if(h<J){var Se=s-J,k=Math.min(J,me);for(Se+h<0&&nn(3);h<k;++h)t[h]=i[Se+h]}for(;h<me;++h)t[h]=t[h-J]}}e.l=m,e.p=xe,e.b=h,e.f=u,m&&(u=1,e.m=g,e.d=x,e.n=p)}while(!u&&(l||h<t.length));return h!=t.length&&a?ho(t,0,h):t.subarray(0,h)};var Nh=new rn(0);var An=function(n,e){return n[e]|n[e+1]<<8},cn=function(n,e){return(n[e]|n[e+1]<<8|n[e+2]<<16|n[e+3]<<24)>>>0},vr=function(n,e){return cn(n,e)+cn(n,e+4)*4294967296};function Uh(n,e){return Dh(n,{i:2},e&&e.out,e&&e.dictionary)}var uo=typeof TextDecoder<"u"&&new TextDecoder,Fh=0;try{uo.decode(Nh,{stream:!0}),Fh=1}catch{}var Oh=function(n){for(var e="",t=0;;){var i=n[t++],r=(i>127)+(i>223)+(i>239);if(t+r>n.length)return{s:e,r:ho(n,t-1)};r?r==3?(i=((i&15)<<18|(n[t++]&63)<<12|(n[t++]&63)<<6|n[t++]&63)-65536,e+=String.fromCharCode(55296|i>>10,56320|i&1023)):r&1?e+=String.fromCharCode((i&31)<<6|n[t++]&63):e+=String.fromCharCode((i&15)<<12|(n[t++]&63)<<6|n[t++]&63):e+=String.fromCharCode(i)}};function hl(n,e){if(e){for(var t="",i=0;i<n.length;i+=16384)t+=String.fromCharCode.apply(null,n.subarray(i,i+16384));return t}else{if(uo)return uo.decode(n);var r=Oh(n),s=r.s,t=r.r;return t.length&&nn(8),s}}var Bh=function(n,e){return e+30+An(n,e+26)+An(n,e+28)},zh=function(n,e,t){return e?hl(n):t?t(n):hl(n,!0)},kh=function(n){return new Date((n>>25)+1980,(n>>21&15)-1,n>>16&31,n>>11&31,n>>5&63,(n&31)<<1)},Vh=function(n,e,t){var i=An(n,e+28),r=An(n,e+30),s=zh(n.subarray(e+46,e+46+i),An(n,e+8)&2048,t),o=e+46+i,a=Hh(n,o,r,cn(n,e+20),cn(n,e+24),cn(n,e+42)),c=a[0],l=a[1],u=a[2];return[An(n,e+10),kh(cn(n,e+12)),c,l,s,o+r+An(n,e+32),cn(n,e+38),u]},Hh=function(n,e,t,i,r,s){var o=i==4294967295,a=r==4294967295,c=s==4294967295,l=e+t,u=o+a+c;if(u){for(;e+4<l;e+=4+An(n,e+2))if(An(n,e)==1)return[o?vr(n,e+4+8*a):i,a?vr(n,e+4):r,c?vr(n,e+4+8*(a+o)):s,1]}return[i,r,s,0]};function yl(n,e){for(var t=Object.create(null),i=n.length,r=i-22;cn(n,r)!=101010256;--r)(r<0||i-r>65558)&&nn(13);var s=An(n,r+8),o=cn(n,r+16);if(cn(n,r-20)==117853008){var a=vr(n,r-12);cn(n,a)==101075792&&(s=cn(n,a+32),o=vr(n,a+48))}if(!s)return t;for(var c=e&&e.filter,l=e&&e.filenameDecoder,u=0;u<s;++u){var d=Vh(n,o,l),h=d[0],m=d[1],x=d[2],g=d[3],p=d[4],f=d[5],w=d[6],M=d[7],E=Bh(n,M);o=f,(o>i||E+x>i||h==8&&g>x*1032)&&nn(13),(!c||c({name:p,compression:h,mtime:m,attrs:w,size:x,originalSize:g}))&&(h?h==8?t[p]=Uh(n.subarray(E,E+x),{out:new rn(g)}):nn(14,"unknown compression type "+h):t[p]=ho(n,E,E+x))}return t}async function Gh(n){if(n.length>1e5)throw new Error("Directory selection exceeds 100,000 files");let e=new Map,t=[],i=64*1024*1024;for(let c of n){let l=c.webkitRelativePath.split("/"),u=l.indexOf("data");if(u<0)continue;let d=l.slice(u).join("/");if(e.has(d))throw new Error("Multiple game data directories were selected");e.set(d,c)}function r(){for(let c of t)URL.revokeObjectURL(c);t.length=0}let s=(c,l)=>{let u=URL.createObjectURL(new Blob([c],{type:l}));return t.push(u),u},o=async c=>{let l=e.get(c)??e.get(c+".zip");if(!l)throw new Error("Missing local game asset: "+c);if(l.size>i)throw new Error("Native file exceeds 64 MiB: "+c);let u=new Uint8Array(await l.arrayBuffer());if(!l.name.endsWith(".zip"))return u;let d=0,h=0,m=yl(u,{filter:g=>{if(d++,h+=g.originalSize,d>4||h>i)throw new Error("Texture archive exceeds extraction limits");return!g.name.endsWith("/")}}),x=Object.values(m);if(x.length!==1)throw new Error("Expected one image per texture archive: "+c);return x[0]},a=async(c,l)=>s(await o(c),l);try{let c=await a("data/config/BlockConfig.xml","application/xml"),l=await a("data/config/BlockTypes.properties","text/plain"),u={},d=0;for(let[w,M]of e)if(w.startsWith("data/shader/")&&/\.(glsl|vsh|fsh|gsh|csh)$/.test(w)){if(d+=M.size,d>32*1024*1024)throw new Error("Shader corpus exceeds 32 MiB");u[w]=await M.text()}if(!u["data/shader/scanline/scanline.frag.glsl"])throw new Error("Missing native Display shader");let h=128,m=[];for(let w=0;w<4;w++){let M="t"+String(w).padStart(3,"0"),E=`data/textures/block/Default/${h}/`,N={layer:w,url:await a(E+M+".png","image/png"),normal:null,normalFormat:null};for(let A of["png","tga"])if(e.has(E+M+"_NRM."+A)||e.has(E+M+"_NRM."+A+".zip")){N.normal=await a(E+M+"_NRM."+A,A==="png"?"image/png":"application/octet-stream"),N.normalFormat=A;break}m.push(N)}let x={};for(let w of["blue","red","green","yellow","purple"])x[w]=await a("data/image-resource/screen-gui-"+w+".png","image/png");let g=[],p=0;for(let[w,M]of e){let E=w.match(/^data\/image-resource\/build-icons-(\d{2})-16x16-gui-\.png$/);if(!(!E||Number(E[1])>=32)){if(p+=M.size,p>64*1024*1024)throw new Error("Inventory icon sheets exceed 64 MiB");g.push({layer:Number(E[1]),url:await a(w,"image/png")})}}let f={regular:await a("data/font/Monda-Regular.ttf","font/ttf"),bold:await a("data/font/Monda-Bold.ttf","font/ttf")};return{manifest:{ready:!0,source:"User-selected local files; no network transfer",renderer:"StarMade-3D 1.4.2",three:"0.164.1",decoder:"2.5.2",tileSize:h,textures:m,backgrounds:x,fonts:f,fontFamily:"StarMadeDisplay",config:c,types:l,iconSheets:g,shaders:s(JSON.stringify(u),"application/json"),overlay:await a(`data/textures/block/Default/${h}/overlays.png`,"image/png"),shaderCount:Object.keys(u).length},dispose:r}}catch(c){throw r(),c}}globalThis.SML_NATIVE_ASSETS_FROM_FILES=Gh;function Yr(n,e){if(/<!DOCTYPE/i.test(n))throw new Error("DOCTYPE is not accepted in rendering configuration");let t=new DOMParser().parseFromString(n,"application/xml");if(t.querySelector("parsererror"))throw new Error("Malformed native BlockConfig XML");let i=new Map;for(let s of e.split(/\r?\n/)){let o=s.trim().match(/^([^#!\s=]+)\s*=\s*(\d+)\s*$/);o&&i.set(o[1],Number(o[2]))}let r=new Map;for(let s of t.getElementsByTagName("Block")){let o=s.getAttribute("type"),a=i.get(o)??(/^\d+$/.test(o)?Number(o):void 0);if(!a)continue;if(r.has(a))throw new Error("Duplicate native block type "+a);let c=new Map([...s.children].map(x=>[x.tagName,x.textContent.trim()])),l=(x,g=0)=>{let p=c.get(x),f=p===void 0?g:Number(p);if(!Number.isFinite(f))throw new Error("Invalid native numeric field "+x);return f},u=x=>c.get(x)==="true",d=(s.getAttribute("textureId")??"").split(",").map(x=>Number(x.trim()));if(!d.length||!d.every(Number.isInteger))throw new Error("Invalid native textures for "+a);let h=s.getAttribute("icon"),m=h!==null&&/^\d+$/.test(h)?Number(h):null;r.set(a,{id:a,name:s.getAttribute("name")??String(a),typeName:o,category:s.parentNode.nodeName,textureIds:d,iconIndex:Number.isSafeInteger(m)&&m>=0&&m<8192?m:null,placable:c.get("Placable")!=="false",door:u("Door"),hp:l("Hitpoints",100),blockStyle:l("BlockStyle"),individualSides:l("IndividualSides",1),slab:l("Slab"),transparent:u("Transparency"),animated:u("Animated"),canActivate:u("CanActivate"),hasActivationTexture:u("HasActivationTexture"),sideTexturesPointToOrientation:u("SideTexturesPointToOrientation"),drawOnlyInBuildMode:u("OnlyDrawnInBuildMode"),extendedTexture:u("ExtendedTexture4x4"),drawLogicConnection:u("DrawLogicConnection"),logicBlock:u("LogicBlock"),lightSource:u("LightSource"),lightSourceColor:(c.get("LightSourceColor")??"1,1,1,1").split(",").map(Number),lodShape:c.get("LodShape")??"",lodShapeActive:c.get("LodShapeActive")??"",lodShapeStyle:l("LodShapeFromFar")})}if(!r.size)throw new Error("No native block identities resolved");return r}var _r=[1,1,1,1],_l=127,fo={off:0,ore:1,flora:17},Oy=Object.freeze([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,0,0,0,0,0,0,0,0,0,0,0,0]);function $r(n){return!!n.animated}function Mr(n){let e=n.individualSides??1,t=wl(n.textureIds??[0],e),i=td(n.slab??nd(n)),r=$h(n.resourceInjection);return{id:n.id,name:n.name,maxHitPointsFull:Yh(n.maxHitPointsFull??n.maxHitPoints??n.hp??100),blockStyle:Qh(n.blockStyle??0),transparent:n.transparent??!1,animated:n.animated??!1,individualSides:e,slab:i,sideTexturesPointToOrientation:n.sideTexturesPointToOrientation??!1,hasActivationTexture:n.hasActivationTexture??!1,canActivate:n.canActivate??!1,drawOnlyInBuildMode:n.drawOnlyInBuildMode??n.drawnOnlyInBuildMode??n.onlyInBuildMode??!1,extendedTexture:n.extendedTexture??n.isExtendedTexture??!1,reactorChamberSpecific:n.reactorChamberSpecific??!!n.chamberRoot,resourceInjection:r,resourceInjectionIndex:fo[r],lightSource:n.lightSource??!1,lightSourceColor:ed(n.lightSourceColor),drawLogicConnection:n.drawLogicConnection??!1,logicBlock:n.logicBlock??!1,logicSignaledByRail:n.logicSignaledByRail??!1,logicBlockButton:n.logicBlockButton??!1,lodShape:Ml(n.lodShape),lodShapeActive:Ml(n.lodShapeActive),lodShapeStyle:qh(n.lodShapeStyle??n.lodShapeFromFar??Xh(n.lodShape)),lodCollisionPhysical:n.lodCollisionPhysical??!0,textureIds:t,slabIds:n.slabIds?.slice(0,3)??[],textures:Jh(t)}}function Wh(n,e,t){return n?n.blockStyle===6?Kh(e,t):n.individualSides>=6?Zh(e,t):n.individualSides===3?jh(e):e:e}function Pi(n,e,t,i){let r=Wh(n,e,t),s=n.textureIds[r]??n.textureIds[0]??0;return n.hasActivationTexture&&!i?s+1:s}function Sl(n){let t=Math.max(0,Math.min(_l,Math.trunc(n)))/_l;return t<1?Math.max(0,Math.min(7,Math.trunc((1-t)*7))):0}function Ml(n){let e=n?.trim()??"";return e==="0"||e==="1"||e==="2"?"":e}function Xh(n){let e=n?.trim();return e==="0"||e==="1"||e==="2"?e:void 0}function qh(n){let e=typeof n=="string"?Number.parseInt(n,10):n;return e===1||e===2?e:0}function Yh(n){return Number.isFinite(n)&&n>0?Math.trunc(n):100}function $h(n){let e=typeof n=="object"&&n!==null?n.name??n.index:n;if(typeof e=="number")return e===fo.ore?"ore":e===fo.flora?"flora":"off";let t=e?.toLowerCase().trim();return t==="ore"?"ore":t==="flora"?"flora":"off"}function Zh(n,e){return 5-[[5,4,3,2,0,1],[4,5,3,2,1,0],[1,0,5,4,2,3],[0,1,4,5,3,2],[1,0,3,2,4,5],[0,1,3,2,5,4]][bl(e,0,5)][n]}function Kh(n,e){return 5-[[5,4,2,3,0,1],[4,5,2,3,1,0],[0,1,4,5,3,2],[1,0,5,4,2,3],[1,0,3,2,4,5],[0,1,2,3,5,4]][Math.floor(bl(e,0,23)/4)][n]}function jh(n){return 5-[0,0,3,2,0,0][n]}function bl(n,e,t){return Math.min(t,Math.max(e,Math.trunc(n)))}function wl(n,e){let t=n[0]??0;return n.length>=6?n.slice(0,6):e>=6?[t,t+1,t+2,t+3,t+4,t+5]:e===3?[t+2,t+2,t,t+1,t+2,t+2]:[t,t,t,t,t,t]}function Jh(n){let e=wl(n,n.length>=6?6:1);return{front:e[0]??0,back:e[1]??0,top:e[2]??0,bottom:e[3]??0,right:e[4]??0,left:e[5]??0}}function Qh(n){return n===0||n===1||n===2||n===3||n===4||n===5||n===6?n:0}function ed(n){return n?[n[0]??_r[0],n[1]??_r[1],n[2]??_r[2],n[3]??_r[3]]:_r}function td(n){return n===0||n===1||n===2||n===3?n:0}function nd(n){let e=n.slabIds?.indexOf(n.id)??-1;if(e>=0)return e+1;let t=n.xmlTypeName??"";return/_THREE_QUARTER_SLAB$/i.test(t)?1:/_HALF_SLAB$/i.test(t)?2:/_QUARTER_SLAB$/i.test(t)?3:0}function El(n){if(!Number.isInteger(n)||n<=0)throw new Error(`tileSize must be a positive integer, got ${n}`);let e=16,t=16,i=e*t;return{tileSize:n,columns:e,rows:t,uvInset:.00485,layers:[{layer:0,textureIdOffset:0,tileCount:i,name:"t000"},{layer:1,textureIdOffset:i,tileCount:i,name:"t001"},{layer:2,textureIdOffset:i*2,tileCount:i,name:"t002"},{layer:3,textureIdOffset:i*3,tileCount:i,name:"t003"},{layer:7,textureIdOffset:i*7,tileCount:i,name:"custom"}],overlayName:"overlays"}}function po(n,e){if(!Number.isInteger(n)||n<0)throw new Error(`tileId must be a non-negative integer, got ${n}`);let t=e.layers.find(i=>n>=i.textureIdOffset&&n<i.textureIdOffset+i.tileCount);if(!t)throw new Error(`tileId ${n} is outside StarMade cube atlas layers`);return t}function Tl(n,e){let t=po(n,e);return n-t.textureIdOffset}var bn={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},bi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},id=0,Al=1,rd=2;var ru=1,sd=2,Gn=3,In=0,tn=1,_n=2,Qn=0,Ji=1,Cl=2,Rl=3,Il=4,od=5,fi=100,ad=101,ld=102,cd=103,ud=104,hd=200,dd=201,fd=202,pd=203,Zo=204,Ko=205,md=206,gd=207,xd=208,vd=209,yd=210,_d=211,Md=212,Sd=213,bd=214,wd=0,Ed=1,Td=2,Ms=3,Ad=4,Cd=5,Rd=6,Id=7,La=0,Pd=1,Ld=2,Rn=0,Dd=1,Nd=2,Ud=3,Fd=4,Od=5,Bd=6,zd=7;var su=300,nr=301,ir=302,jo=303,Jo=304,Zs=306,Pn=1e3,en=1001,Qo=1002,vt=1003,kd=1004;var Zr=1005;var bt=1006,mo=1007;var Ft=1008;var ln=1009,Vd=1010,Hd=1011,ou=1012,Ks=1013,rr=1014,Jn=1015,js=1016,au=1017,lu=1018,Vr=1020,Gd=35902,Wd=1021,Xd=1022,Wt=1023,qd=1024,Yd=1025,Qi=1026,Pr=1027,$d=1028,cu=1029,Zd=1030,uu=1031,hu=1033,go=33776,xo=33777,vo=33778,yo=33779,Pl=35840,Ll=35841,Dl=35842,Nl=35843,Ul=36196,Fl=37492,Ol=37496,Bl=37808,zl=37809,kl=37810,Vl=37811,Hl=37812,Gl=37813,Wl=37814,Xl=37815,ql=37816,Yl=37817,$l=37818,Zl=37819,Kl=37820,jl=37821,_o=36492,Jl=36494,Ql=36495,Kd=36283,ec=36284,tc=36285,nc=36286;var Ss=2300,bs=2301,Mo=2302,ic=2400,rc=2401,sc=2402;var jd=3200,Jd=3201,du=0,Qd=1,Dt="",Jt="srgb",ii="srgb-linear",Da="display-p3",Js="display-p3-linear",ws="linear",pt="srgb",Es="rec709",Ts="p3";var Li=7680;var oc=519,ef=512,tf=513,nf=514,fu=515,rf=516,sf=517,of=518,af=519,ac=35044;var As="300 es",Wn=2e3,Cs=2001,Ln=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let r=this._listeners[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let i=this._listeners[e.type];if(i!==void 0){e.target=this;let r=i.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}},kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],lc=1234567,Cr=Math.PI/180,Lr=180/Math.PI;function ur(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(kt[n&255]+kt[n>>8&255]+kt[n>>16&255]+kt[n>>24&255]+"-"+kt[e&255]+kt[e>>8&255]+"-"+kt[e>>16&15|64]+kt[e>>24&255]+"-"+kt[t&63|128]+kt[t>>8&255]+"-"+kt[t>>16&255]+kt[t>>24&255]+kt[i&255]+kt[i>>8&255]+kt[i>>16&255]+kt[i>>24&255]).toLowerCase()}function Ht(n,e,t){return Math.max(e,Math.min(t,n))}function Na(n,e){return(n%e+e)%e}function lf(n,e,t,i,r){return i+(n-e)*(r-i)/(t-e)}function cf(n,e,t){return n!==e?(t-n)/(e-n):0}function Rr(n,e,t){return(1-t)*n+t*e}function uf(n,e,t,i){return Rr(n,e,1-Math.exp(-t*i))}function hf(n,e=1){return e-Math.abs(Na(n,e*2)-e)}function df(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function ff(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function pf(n,e){return n+Math.floor(Math.random()*(e-n+1))}function mf(n,e){return n+Math.random()*(e-n)}function gf(n){return n*(.5-Math.random())}function xf(n){n!==void 0&&(lc=n);let e=lc+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function vf(n){return n*Cr}function yf(n){return n*Lr}function _f(n){return(n&n-1)===0&&n!==0}function Mf(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Sf(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function bf(n,e,t,i,r){let s=Math.cos,o=Math.sin,a=s(t/2),c=o(t/2),l=s((e+i)/2),u=o((e+i)/2),d=s((e-i)/2),h=o((e-i)/2),m=s((i-e)/2),x=o((i-e)/2);switch(r){case"XYX":n.set(a*u,c*d,c*h,a*l);break;case"YZY":n.set(c*h,a*u,c*d,a*l);break;case"ZXZ":n.set(c*d,c*h,a*u,a*l);break;case"XZX":n.set(a*u,c*x,c*m,a*l);break;case"YXY":n.set(c*m,a*u,c*x,a*l);break;case"ZYZ":n.set(c*x,c*m,a*u,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function Zi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function $t(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Hr={DEG2RAD:Cr,RAD2DEG:Lr,generateUUID:ur,clamp:Ht,euclideanModulo:Na,mapLinear:lf,inverseLerp:cf,lerp:Rr,damp:uf,pingpong:hf,smoothstep:df,smootherstep:ff,randInt:pf,randFloat:mf,randFloatSpread:gf,seededRandom:xf,degToRad:vf,radToDeg:yf,isPowerOfTwo:_f,ceilPowerOfTwo:Mf,floorPowerOfTwo:Sf,setQuaternionFromProperEuler:bf,normalize:$t,denormalize:Zi},Ue=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Ht(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*i-o*r+e.x,this.y=s*r+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Qe=class n{constructor(e,t,i,r,s,o,a,c,l){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,c,l)}set(e,t,i,r,s,o,a,c,l){let u=this.elements;return u[0]=e,u[1]=r,u[2]=a,u[3]=t,u[4]=s,u[5]=c,u[6]=i,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],u=i[4],d=i[7],h=i[2],m=i[5],x=i[8],g=r[0],p=r[3],f=r[6],w=r[1],M=r[4],E=r[7],N=r[2],A=r[5],T=r[8];return s[0]=o*g+a*w+c*N,s[3]=o*p+a*M+c*A,s[6]=o*f+a*E+c*T,s[1]=l*g+u*w+d*N,s[4]=l*p+u*M+d*A,s[7]=l*f+u*E+d*T,s[2]=h*g+m*w+x*N,s[5]=h*p+m*M+x*A,s[8]=h*f+m*E+x*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8];return t*o*u-t*a*l-i*s*u+i*a*c+r*s*l-r*o*c}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],d=u*o-a*l,h=a*c-u*s,m=l*s-o*c,x=t*d+i*h+r*m;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/x;return e[0]=d*g,e[1]=(r*l-u*i)*g,e[2]=(a*i-r*o)*g,e[3]=h*g,e[4]=(u*t-r*c)*g,e[5]=(r*s-a*t)*g,e[6]=m*g,e[7]=(i*c-l*t)*g,e[8]=(o*t-i*s)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,o,a){let c=Math.cos(s),l=Math.sin(s);return this.set(i*c,i*l,-i*(c*o+l*a)+o+e,-r*l,r*c,-r*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(So.makeScale(e,t)),this}rotate(e){return this.premultiply(So.makeRotation(-e)),this}translate(e,t){return this.premultiply(So.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},So=new Qe;function pu(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Dr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function wf(){let n=Dr("canvas");return n.style.display="block",n}var cc={};function Ef(n){n in cc||(cc[n]=!0,console.warn(n))}var uc=new Qe().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),hc=new Qe().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Kr={[ii]:{transfer:ws,primaries:Es,toReference:n=>n,fromReference:n=>n},[Jt]:{transfer:pt,primaries:Es,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[Js]:{transfer:ws,primaries:Ts,toReference:n=>n.applyMatrix3(hc),fromReference:n=>n.applyMatrix3(uc)},[Da]:{transfer:pt,primaries:Ts,toReference:n=>n.convertSRGBToLinear().applyMatrix3(hc),fromReference:n=>n.applyMatrix3(uc).convertLinearToSRGB()}},Tf=new Set([ii,Js]),ut={enabled:!0,_workingColorSpace:ii,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!Tf.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,e,t){if(this.enabled===!1||e===t||!e||!t)return n;let i=Kr[e].toReference,r=Kr[t].fromReference;return r(i(n))},fromWorkingColorSpace:function(n,e){return this.convert(n,this._workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this._workingColorSpace)},getPrimaries:function(n){return Kr[n].primaries},getTransfer:function(n){return n===Dt?ws:Kr[n].transfer}};function er(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function bo(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Di,ea=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Di===void 0&&(Di=Dr("canvas")),Di.width=e.width,Di.height=e.height;let i=Di.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=Di}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Dr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=er(s[o]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(er(t[i]/255)*255):t[i]=er(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Af=0,Rs=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Af++}),this.uuid=ur(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(wo(r[o].image)):s.push(wo(r[o]))}else s=wo(r);i.url=s}return t||(e.images[this.uuid]=i),i}};function wo(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ea.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Cf=0,Kt=class n extends Ln{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=en,r=en,s=bt,o=Ft,a=Wt,c=ln,l=n.DEFAULT_ANISOTROPY,u=Dt){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Cf++}),this.uuid=ur(),this.name="",this.source=new Rs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ue(0,0),this.repeat=new Ue(1,1),this.center=new Ue(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==su)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Pn:e.x=e.x-Math.floor(e.x);break;case en:e.x=e.x<0?0:1;break;case Qo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Pn:e.y=e.y-Math.floor(e.y);break;case en:e.y=e.y<0?0:1;break;case Qo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Kt.DEFAULT_IMAGE=null;Kt.DEFAULT_MAPPING=su;Kt.DEFAULT_ANISOTROPY=1;var st=class n{constructor(e=0,t=0,i=0,r=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*i+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*i+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*i+o[11]*r+o[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s,c=e.elements,l=c[0],u=c[4],d=c[8],h=c[1],m=c[5],x=c[9],g=c[2],p=c[6],f=c[10];if(Math.abs(u-h)<.01&&Math.abs(d-g)<.01&&Math.abs(x-p)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+g)<.1&&Math.abs(x+p)<.1&&Math.abs(l+m+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,E=(m+1)/2,N=(f+1)/2,A=(u+h)/4,T=(d+g)/4,P=(x+p)/4;return M>E&&M>N?M<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(M),r=A/i,s=T/i):E>N?E<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(E),i=A/r,s=P/r):N<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(N),i=T/s,r=P/s),this.set(i,r,s,t),this}let w=Math.sqrt((p-x)*(p-x)+(d-g)*(d-g)+(h-u)*(h-u));return Math.abs(w)<.001&&(w=1),this.x=(p-x)/w,this.y=(d-g)/w,this.z=(h-u)/w,this.w=Math.acos((l+m+f-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ta=class extends Ln{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new st(0,0,e,t),this.scissorTest=!1,this.viewport=new st(0,0,e,t);let r={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let s=new Kt(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,r=e.textures.length;i<r;i++)this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Rs(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xn=class extends ta{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},mi=class extends Kt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=vt,this.minFilter=vt,this.wrapR=en,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var na=class extends Kt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=vt,this.minFilter=vt,this.wrapR=en,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Mn=class{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,o,a){let c=i[r+0],l=i[r+1],u=i[r+2],d=i[r+3],h=s[o+0],m=s[o+1],x=s[o+2],g=s[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=u,e[t+3]=d;return}if(a===1){e[t+0]=h,e[t+1]=m,e[t+2]=x,e[t+3]=g;return}if(d!==g||c!==h||l!==m||u!==x){let p=1-a,f=c*h+l*m+u*x+d*g,w=f>=0?1:-1,M=1-f*f;if(M>Number.EPSILON){let N=Math.sqrt(M),A=Math.atan2(N,f*w);p=Math.sin(p*A)/N,a=Math.sin(a*A)/N}let E=a*w;if(c=c*p+h*E,l=l*p+m*E,u=u*p+x*E,d=d*p+g*E,p===1-a){let N=1/Math.sqrt(c*c+l*l+u*u+d*d);c*=N,l*=N,u*=N,d*=N}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,r,s,o){let a=i[r],c=i[r+1],l=i[r+2],u=i[r+3],d=s[o],h=s[o+1],m=s[o+2],x=s[o+3];return e[t]=a*x+u*d+c*m-l*h,e[t+1]=c*x+u*h+l*d-a*m,e[t+2]=l*x+u*m+a*h-c*d,e[t+3]=u*x-a*d-c*h-l*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(i/2),u=a(r/2),d=a(s/2),h=c(i/2),m=c(r/2),x=c(s/2);switch(o){case"XYZ":this._x=h*u*d+l*m*x,this._y=l*m*d-h*u*x,this._z=l*u*x+h*m*d,this._w=l*u*d-h*m*x;break;case"YXZ":this._x=h*u*d+l*m*x,this._y=l*m*d-h*u*x,this._z=l*u*x-h*m*d,this._w=l*u*d+h*m*x;break;case"ZXY":this._x=h*u*d-l*m*x,this._y=l*m*d+h*u*x,this._z=l*u*x+h*m*d,this._w=l*u*d-h*m*x;break;case"ZYX":this._x=h*u*d-l*m*x,this._y=l*m*d+h*u*x,this._z=l*u*x-h*m*d,this._w=l*u*d+h*m*x;break;case"YZX":this._x=h*u*d+l*m*x,this._y=l*m*d+h*u*x,this._z=l*u*x-h*m*d,this._w=l*u*d-h*m*x;break;case"XZY":this._x=h*u*d-l*m*x,this._y=l*m*d-h*u*x,this._z=l*u*x+h*m*d,this._w=l*u*d+h*m*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],r=t[4],s=t[8],o=t[1],a=t[5],c=t[9],l=t[2],u=t[6],d=t[10],h=i+a+d;if(h>0){let m=.5/Math.sqrt(h+1);this._w=.25/m,this._x=(u-c)*m,this._y=(s-l)*m,this._z=(o-r)*m}else if(i>a&&i>d){let m=2*Math.sqrt(1+i-a-d);this._w=(u-c)/m,this._x=.25*m,this._y=(r+o)/m,this._z=(s+l)/m}else if(a>d){let m=2*Math.sqrt(1+a-i-d);this._w=(s-l)/m,this._x=(r+o)/m,this._y=.25*m,this._z=(c+u)/m}else{let m=2*Math.sqrt(1+d-i-a);this._w=(o-r)/m,this._x=(s+l)/m,this._y=(c+u)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ht(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,r=e._y,s=e._z,o=e._w,a=t._x,c=t._y,l=t._z,u=t._w;return this._x=i*u+o*a+r*l-s*c,this._y=r*u+o*c+s*a-i*l,this._z=s*u+o*l+i*c-r*a,this._w=o*u-i*a-r*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,r=this._y,s=this._z,o=this._w,a=o*e._w+i*e._x+r*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=i,this._y=r,this._z=s,this;let c=1-a*a;if(c<=Number.EPSILON){let m=1-t;return this._w=m*o+t*this._w,this._x=m*i+t*this._x,this._y=m*r+t*this._y,this._z=m*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),d=Math.sin((1-t)*u)/l,h=Math.sin(t*u)/l;return this._w=o*d+this._w*h,this._x=i*d+this._x*h,this._y=r*d+this._y*h,this._z=s*d+this._z*h,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(dc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(dc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,r=this.z,s=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*r-a*i),u=2*(a*t-s*r),d=2*(s*i-o*t);return this.x=t+c*l+o*d-a*u,this.y=i+c*u+a*l-s*d,this.z=r+c*d+s*u-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,r=e.y,s=e.z,o=t.x,a=t.y,c=t.z;return this.x=r*c-s*a,this.y=s*o-i*c,this.z=i*a-r*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Eo.copy(this).projectOnVector(e),this.sub(Eo)}reflect(e){return this.sub(Eo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Ht(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Eo=new R,dc=new Mn,jt=class{constructor(e=new R(1/0,1/0,1/0),t=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(xn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(xn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=xn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,xn):xn.fromBufferAttribute(s,o),xn.applyMatrix4(e.matrixWorld),this.expandByPoint(xn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),jr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),jr.copy(i.boundingBox)),jr.applyMatrix4(e.matrixWorld),this.union(jr)}let r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,xn),xn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Sr),Jr.subVectors(this.max,Sr),Ni.subVectors(e.a,Sr),Ui.subVectors(e.b,Sr),Fi.subVectors(e.c,Sr),qn.subVectors(Ui,Ni),Yn.subVectors(Fi,Ui),oi.subVectors(Ni,Fi);let t=[0,-qn.z,qn.y,0,-Yn.z,Yn.y,0,-oi.z,oi.y,qn.z,0,-qn.x,Yn.z,0,-Yn.x,oi.z,0,-oi.x,-qn.y,qn.x,0,-Yn.y,Yn.x,0,-oi.y,oi.x,0];return!To(t,Ni,Ui,Fi,Jr)||(t=[1,0,0,0,1,0,0,0,1],!To(t,Ni,Ui,Fi,Jr))?!1:(Qr.crossVectors(qn,Yn),t=[Qr.x,Qr.y,Qr.z],To(t,Ni,Ui,Fi,Jr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(On[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),On[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),On[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),On[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),On[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),On[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),On[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),On[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(On),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},On=[new R,new R,new R,new R,new R,new R,new R,new R],xn=new R,jr=new jt,Ni=new R,Ui=new R,Fi=new R,qn=new R,Yn=new R,oi=new R,Sr=new R,Jr=new R,Qr=new R,ai=new R;function To(n,e,t,i,r){for(let s=0,o=n.length-3;s<=o;s+=3){ai.fromArray(n,s);let a=r.x*Math.abs(ai.x)+r.y*Math.abs(ai.y)+r.z*Math.abs(ai.z),c=e.dot(ai),l=t.dot(ai),u=i.dot(ai);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Rf=new jt,br=new R,Ao=new R,sr=class{constructor(e=new R,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Rf.setFromPoints(e).getCenter(i);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;br.subVectors(e,this.center);let t=br.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(br,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ao.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(br.copy(e.center).add(Ao)),this.expandByPoint(br.copy(e.center).sub(Ao))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Bn=new R,Co=new R,es=new R,$n=new R,Ro=new R,ts=new R,Io=new R,gi=class{constructor(e=new R,t=new R(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Bn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Bn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Bn.copy(this.origin).addScaledVector(this.direction,t),Bn.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){Co.copy(e).add(t).multiplyScalar(.5),es.copy(t).sub(e).normalize(),$n.copy(this.origin).sub(Co);let s=e.distanceTo(t)*.5,o=-this.direction.dot(es),a=$n.dot(this.direction),c=-$n.dot(es),l=$n.lengthSq(),u=Math.abs(1-o*o),d,h,m,x;if(u>0)if(d=o*c-a,h=o*a-c,x=s*u,d>=0)if(h>=-x)if(h<=x){let g=1/u;d*=g,h*=g,m=d*(d+o*h+2*a)+h*(o*d+h+2*c)+l}else h=s,d=Math.max(0,-(o*h+a)),m=-d*d+h*(h+2*c)+l;else h=-s,d=Math.max(0,-(o*h+a)),m=-d*d+h*(h+2*c)+l;else h<=-x?(d=Math.max(0,-(-o*s+a)),h=d>0?-s:Math.min(Math.max(-s,-c),s),m=-d*d+h*(h+2*c)+l):h<=x?(d=0,h=Math.min(Math.max(-s,-c),s),m=h*(h+2*c)+l):(d=Math.max(0,-(o*s+a)),h=d>0?s:Math.min(Math.max(-s,-c),s),m=-d*d+h*(h+2*c)+l);else h=o>0?-s:s,d=Math.max(0,-(o*h+a)),m=-d*d+h*(h+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,d),r&&r.copy(Co).addScaledVector(es,h),m}intersectSphere(e,t){Bn.subVectors(e.center,this.origin);let i=Bn.dot(this.direction),r=Bn.dot(Bn)-i*i,s=e.radius*e.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,o,a,c,l=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return l>=0?(i=(e.min.x-h.x)*l,r=(e.max.x-h.x)*l):(i=(e.max.x-h.x)*l,r=(e.min.x-h.x)*l),u>=0?(s=(e.min.y-h.y)*u,o=(e.max.y-h.y)*u):(s=(e.max.y-h.y)*u,o=(e.min.y-h.y)*u),i>o||s>r||((s>i||isNaN(i))&&(i=s),(o<r||isNaN(r))&&(r=o),d>=0?(a=(e.min.z-h.z)*d,c=(e.max.z-h.z)*d):(a=(e.max.z-h.z)*d,c=(e.min.z-h.z)*d),i>c||a>r)||((a>i||i!==i)&&(i=a),(c<r||r!==r)&&(r=c),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,Bn)!==null}intersectTriangle(e,t,i,r,s){Ro.subVectors(t,e),ts.subVectors(i,e),Io.crossVectors(Ro,ts);let o=this.direction.dot(Io),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;$n.subVectors(this.origin,e);let c=a*this.direction.dot(ts.crossVectors($n,ts));if(c<0)return null;let l=a*this.direction.dot(Ro.cross($n));if(l<0||c+l>o)return null;let u=-a*$n.dot(Io);return u<0?null:this.at(u/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ke=class n{constructor(e,t,i,r,s,o,a,c,l,u,d,h,m,x,g,p){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,c,l,u,d,h,m,x,g,p)}set(e,t,i,r,s,o,a,c,l,u,d,h,m,x,g,p){let f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=r,f[1]=s,f[5]=o,f[9]=a,f[13]=c,f[2]=l,f[6]=u,f[10]=d,f[14]=h,f[3]=m,f[7]=x,f[11]=g,f[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,r=1/Oi.setFromMatrixColumn(e,0).length(),s=1/Oi.setFromMatrixColumn(e,1).length(),o=1/Oi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,r=e.y,s=e.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(r),l=Math.sin(r),u=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let h=o*u,m=o*d,x=a*u,g=a*d;t[0]=c*u,t[4]=-c*d,t[8]=l,t[1]=m+x*l,t[5]=h-g*l,t[9]=-a*c,t[2]=g-h*l,t[6]=x+m*l,t[10]=o*c}else if(e.order==="YXZ"){let h=c*u,m=c*d,x=l*u,g=l*d;t[0]=h+g*a,t[4]=x*a-m,t[8]=o*l,t[1]=o*d,t[5]=o*u,t[9]=-a,t[2]=m*a-x,t[6]=g+h*a,t[10]=o*c}else if(e.order==="ZXY"){let h=c*u,m=c*d,x=l*u,g=l*d;t[0]=h-g*a,t[4]=-o*d,t[8]=x+m*a,t[1]=m+x*a,t[5]=o*u,t[9]=g-h*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let h=o*u,m=o*d,x=a*u,g=a*d;t[0]=c*u,t[4]=x*l-m,t[8]=h*l+g,t[1]=c*d,t[5]=g*l+h,t[9]=m*l-x,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let h=o*c,m=o*l,x=a*c,g=a*l;t[0]=c*u,t[4]=g-h*d,t[8]=x*d+m,t[1]=d,t[5]=o*u,t[9]=-a*u,t[2]=-l*u,t[6]=m*d+x,t[10]=h-g*d}else if(e.order==="XZY"){let h=o*c,m=o*l,x=a*c,g=a*l;t[0]=c*u,t[4]=-d,t[8]=l*u,t[1]=h*d+g,t[5]=o*u,t[9]=m*d-x,t[2]=x*d-m,t[6]=a*u,t[10]=g*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(If,e,Pf)}lookAt(e,t,i){let r=this.elements;return sn.subVectors(e,t),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),Zn.crossVectors(i,sn),Zn.lengthSq()===0&&(Math.abs(i.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),Zn.crossVectors(i,sn)),Zn.normalize(),ns.crossVectors(sn,Zn),r[0]=Zn.x,r[4]=ns.x,r[8]=sn.x,r[1]=Zn.y,r[5]=ns.y,r[9]=sn.y,r[2]=Zn.z,r[6]=ns.z,r[10]=sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],u=i[1],d=i[5],h=i[9],m=i[13],x=i[2],g=i[6],p=i[10],f=i[14],w=i[3],M=i[7],E=i[11],N=i[15],A=r[0],T=r[4],P=r[8],S=r[12],y=r[1],L=r[5],W=r[9],D=r[13],G=r[2],ee=r[6],U=r[10],z=r[14],B=r[3],J=r[7],te=r[11],ie=r[15];return s[0]=o*A+a*y+c*G+l*B,s[4]=o*T+a*L+c*ee+l*J,s[8]=o*P+a*W+c*U+l*te,s[12]=o*S+a*D+c*z+l*ie,s[1]=u*A+d*y+h*G+m*B,s[5]=u*T+d*L+h*ee+m*J,s[9]=u*P+d*W+h*U+m*te,s[13]=u*S+d*D+h*z+m*ie,s[2]=x*A+g*y+p*G+f*B,s[6]=x*T+g*L+p*ee+f*J,s[10]=x*P+g*W+p*U+f*te,s[14]=x*S+g*D+p*z+f*ie,s[3]=w*A+M*y+E*G+N*B,s[7]=w*T+M*L+E*ee+N*J,s[11]=w*P+M*W+E*U+N*te,s[15]=w*S+M*D+E*z+N*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],o=e[1],a=e[5],c=e[9],l=e[13],u=e[2],d=e[6],h=e[10],m=e[14],x=e[3],g=e[7],p=e[11],f=e[15];return x*(+s*c*d-r*l*d-s*a*h+i*l*h+r*a*m-i*c*m)+g*(+t*c*m-t*l*h+s*o*h-r*o*m+r*l*u-s*c*u)+p*(+t*l*d-t*a*m-s*o*d+i*o*m+s*a*u-i*l*u)+f*(-r*a*u-t*c*d+t*a*h+r*o*d-i*o*h+i*c*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],d=e[9],h=e[10],m=e[11],x=e[12],g=e[13],p=e[14],f=e[15],w=d*p*l-g*h*l+g*c*m-a*p*m-d*c*f+a*h*f,M=x*h*l-u*p*l-x*c*m+o*p*m+u*c*f-o*h*f,E=u*g*l-x*d*l+x*a*m-o*g*m-u*a*f+o*d*f,N=x*d*c-u*g*c-x*a*h+o*g*h+u*a*p-o*d*p,A=t*w+i*M+r*E+s*N;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/A;return e[0]=w*T,e[1]=(g*h*s-d*p*s-g*r*m+i*p*m+d*r*f-i*h*f)*T,e[2]=(a*p*s-g*c*s+g*r*l-i*p*l-a*r*f+i*c*f)*T,e[3]=(d*c*s-a*h*s-d*r*l+i*h*l+a*r*m-i*c*m)*T,e[4]=M*T,e[5]=(u*p*s-x*h*s+x*r*m-t*p*m-u*r*f+t*h*f)*T,e[6]=(x*c*s-o*p*s-x*r*l+t*p*l+o*r*f-t*c*f)*T,e[7]=(o*h*s-u*c*s+u*r*l-t*h*l-o*r*m+t*c*m)*T,e[8]=E*T,e[9]=(x*d*s-u*g*s-x*i*m+t*g*m+u*i*f-t*d*f)*T,e[10]=(o*g*s-x*a*s+x*i*l-t*g*l-o*i*f+t*a*f)*T,e[11]=(u*a*s-o*d*s-u*i*l+t*d*l+o*i*m-t*a*m)*T,e[12]=N*T,e[13]=(u*g*r-x*d*r+x*i*h-t*g*h-u*i*p+t*d*p)*T,e[14]=(x*a*r-o*g*r-x*i*c+t*g*c+o*i*p-t*a*p)*T,e[15]=(o*d*r-u*a*r+u*i*c-t*d*c-o*i*h+t*a*h)*T,this}scale(e){let t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),r=Math.sin(t),s=1-i,o=e.x,a=e.y,c=e.z,l=s*o,u=s*a;return this.set(l*o+i,l*a-r*c,l*c+r*a,0,l*a+r*c,u*a+i,u*c-r*o,0,l*c-r*a,u*c+r*o,s*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,o){return this.set(1,i,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){let r=this.elements,s=t._x,o=t._y,a=t._z,c=t._w,l=s+s,u=o+o,d=a+a,h=s*l,m=s*u,x=s*d,g=o*u,p=o*d,f=a*d,w=c*l,M=c*u,E=c*d,N=i.x,A=i.y,T=i.z;return r[0]=(1-(g+f))*N,r[1]=(m+E)*N,r[2]=(x-M)*N,r[3]=0,r[4]=(m-E)*A,r[5]=(1-(h+f))*A,r[6]=(p+w)*A,r[7]=0,r[8]=(x+M)*T,r[9]=(p-w)*T,r[10]=(1-(h+g))*T,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){let r=this.elements,s=Oi.set(r[0],r[1],r[2]).length(),o=Oi.set(r[4],r[5],r[6]).length(),a=Oi.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],vn.copy(this);let l=1/s,u=1/o,d=1/a;return vn.elements[0]*=l,vn.elements[1]*=l,vn.elements[2]*=l,vn.elements[4]*=u,vn.elements[5]*=u,vn.elements[6]*=u,vn.elements[8]*=d,vn.elements[9]*=d,vn.elements[10]*=d,t.setFromRotationMatrix(vn),i.x=s,i.y=o,i.z=a,this}makePerspective(e,t,i,r,s,o,a=Wn){let c=this.elements,l=2*s/(t-e),u=2*s/(i-r),d=(t+e)/(t-e),h=(i+r)/(i-r),m,x;if(a===Wn)m=-(o+s)/(o-s),x=-2*o*s/(o-s);else if(a===Cs)m=-o/(o-s),x=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=h,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,r,s,o,a=Wn){let c=this.elements,l=1/(t-e),u=1/(i-r),d=1/(o-s),h=(t+e)*l,m=(i+r)*u,x,g;if(a===Wn)x=(o+s)*d,g=-2*d;else if(a===Cs)x=s*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-h,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=g,c[14]=-x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Oi=new R,vn=new Ke,If=new R(0,0,0),Pf=new R(1,1,1),Zn=new R,ns=new R,sn=new R,fc=new Ke,pc=new Mn,Dn=class n{constructor(e=0,t=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let r=e.elements,s=r[0],o=r[4],a=r[8],c=r[1],l=r[5],u=r[9],d=r[2],h=r[6],m=r[10];switch(t){case"XYZ":this._y=Math.asin(Ht(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,m),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ht(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ht(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Ht(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,m),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Ht(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-Ht(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-u,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return fc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fc,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pc.setFromEuler(this),this.setFromQuaternion(pc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Dn.DEFAULT_ORDER="XYZ";var Nr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Lf=0,mc=new R,Bi=new Mn,zn=new Ke,is=new R,wr=new R,Df=new R,Nf=new Mn,gc=new R(1,0,0),xc=new R(0,1,0),vc=new R(0,0,1),yc={type:"added"},Uf={type:"removed"},zi={type:"childadded",child:null},Po={type:"childremoved",child:null},Xt=class n extends Ln{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lf++}),this.uuid=ur(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new R,t=new Dn,i=new Mn,r=new R(1,1,1);function s(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Ke},normalMatrix:{value:new Qe}}),this.matrix=new Ke,this.matrixWorld=new Ke,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.multiply(Bi),this}rotateOnWorldAxis(e,t){return Bi.setFromAxisAngle(e,t),this.quaternion.premultiply(Bi),this}rotateX(e){return this.rotateOnAxis(gc,e)}rotateY(e){return this.rotateOnAxis(xc,e)}rotateZ(e){return this.rotateOnAxis(vc,e)}translateOnAxis(e,t){return mc.copy(e).applyQuaternion(this.quaternion),this.position.add(mc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(gc,e)}translateY(e){return this.translateOnAxis(xc,e)}translateZ(e){return this.translateOnAxis(vc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(zn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?is.copy(e):is.set(e,t,i);let r=this.parent;this.updateWorldMatrix(!0,!1),wr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?zn.lookAt(wr,is,this.up):zn.lookAt(is,wr,this.up),this.quaternion.setFromRotationMatrix(zn),r&&(zn.extractRotation(r.matrixWorld),Bi.setFromRotationMatrix(zn),this.quaternion.premultiply(Bi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(yc),zi.child=e,this.dispatchEvent(zi),zi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Uf),Po.child=e,this.dispatchEvent(Po),Po.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),zn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),zn.multiply(e.parent.matrixWorld)),e.applyMatrix4(zn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(yc),zi.child=e,this.dispatchEvent(zi),zi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,e,Df),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,Nf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,r=t.length;i<r;i++){let s=t[i];(s.matrixWorldAutoUpdate===!0||e===!0)&&s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let r=this.children;for(let s=0,o=r.length;s<o;s++){let a=r[s];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),r.maxGeometryCount=this._maxGeometryCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let d=c[l];s(e.shapes,d)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];r.animations.push(s(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),u=o(e.images),d=o(e.shapes),h=o(e.skeletons),m=o(e.animations),x=o(e.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),m.length>0&&(i.animations=m),x.length>0&&(i.nodes=x)}return i.object=r,i;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let r=e.children[i];this.add(r.clone())}return this}};Xt.DEFAULT_UP=new R(0,1,0);Xt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var yn=new R,kn=new R,Lo=new R,Vn=new R,ki=new R,Vi=new R,_c=new R,Do=new R,No=new R,Uo=new R,Ki=class n{constructor(e=new R,t=new R,i=new R){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),yn.subVectors(e,t),r.cross(yn);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){yn.subVectors(r,t),kn.subVectors(i,t),Lo.subVectors(e,t);let o=yn.dot(yn),a=yn.dot(kn),c=yn.dot(Lo),l=kn.dot(kn),u=kn.dot(Lo),d=o*l-a*a;if(d===0)return s.set(0,0,0),null;let h=1/d,m=(l*c-a*u)*h,x=(o*u-a*c)*h;return s.set(1-m-x,x,m)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,Vn)===null?!1:Vn.x>=0&&Vn.y>=0&&Vn.x+Vn.y<=1}static getInterpolation(e,t,i,r,s,o,a,c){return this.getBarycoord(e,t,i,r,Vn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Vn.x),c.addScaledVector(o,Vn.y),c.addScaledVector(a,Vn.z),c)}static isFrontFacing(e,t,i,r){return yn.subVectors(i,t),kn.subVectors(e,t),yn.cross(kn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return yn.subVectors(this.c,this.b),kn.subVectors(this.a,this.b),yn.cross(kn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return n.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,r=this.b,s=this.c,o,a;ki.subVectors(r,i),Vi.subVectors(s,i),Do.subVectors(e,i);let c=ki.dot(Do),l=Vi.dot(Do);if(c<=0&&l<=0)return t.copy(i);No.subVectors(e,r);let u=ki.dot(No),d=Vi.dot(No);if(u>=0&&d<=u)return t.copy(r);let h=c*d-u*l;if(h<=0&&c>=0&&u<=0)return o=c/(c-u),t.copy(i).addScaledVector(ki,o);Uo.subVectors(e,s);let m=ki.dot(Uo),x=Vi.dot(Uo);if(x>=0&&m<=x)return t.copy(s);let g=m*l-c*x;if(g<=0&&l>=0&&x<=0)return a=l/(l-x),t.copy(i).addScaledVector(Vi,a);let p=u*x-m*d;if(p<=0&&d-u>=0&&m-x>=0)return _c.subVectors(s,r),a=(d-u)/(d-u+(m-x)),t.copy(r).addScaledVector(_c,a);let f=1/(p+g+h);return o=g*f,a=h*f,t.copy(i).addScaledVector(ki,o).addScaledVector(Vi,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},mu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Kn={h:0,s:0,l:0},rs={h:0,s:0,l:0};function Fo(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ze=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Jt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ut.toWorkingColorSpace(this,t),this}setRGB(e,t,i,r=ut.workingColorSpace){return this.r=e,this.g=t,this.b=i,ut.toWorkingColorSpace(this,r),this}setHSL(e,t,i,r=ut.workingColorSpace){if(e=Na(e,1),t=Ht(t,0,1),i=Ht(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,o=2*i-s;this.r=Fo(o,s,e+1/3),this.g=Fo(o,s,e),this.b=Fo(o,s,e-1/3)}return ut.toWorkingColorSpace(this,r),this}setStyle(e,t=Jt){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Jt){let i=mu[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=er(e.r),this.g=er(e.g),this.b=er(e.b),this}copyLinearToSRGB(e){return this.r=bo(e.r),this.g=bo(e.g),this.b=bo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Jt){return ut.fromWorkingColorSpace(Vt.copy(this),e),Math.round(Ht(Vt.r*255,0,255))*65536+Math.round(Ht(Vt.g*255,0,255))*256+Math.round(Ht(Vt.b*255,0,255))}getHexString(e=Jt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ut.workingColorSpace){ut.fromWorkingColorSpace(Vt.copy(this),t);let i=Vt.r,r=Vt.g,s=Vt.b,o=Math.max(i,r,s),a=Math.min(i,r,s),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=u<=.5?d/(o+a):d/(2-o-a),o){case i:c=(r-s)/d+(r<s?6:0);break;case r:c=(s-i)/d+2;break;case s:c=(i-r)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=ut.workingColorSpace){return ut.fromWorkingColorSpace(Vt.copy(this),t),e.r=Vt.r,e.g=Vt.g,e.b=Vt.b,e}getStyle(e=Jt){ut.fromWorkingColorSpace(Vt.copy(this),e);let t=Vt.r,i=Vt.g,r=Vt.b;return e!==Jt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Kn),this.setHSL(Kn.h+e,Kn.s+t,Kn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Kn),e.getHSL(rs);let i=Rr(Kn.h,rs.h,t),r=Rr(Kn.s,rs.s,t),s=Rr(Kn.l,rs.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Vt=new Ze;Ze.NAMES=mu;var Ff=0,ei=class extends Ln{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ff++}),this.uuid=ur(),this.name="",this.type="Material",this.blending=Ji,this.side=In,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zo,this.blendDst=Ko,this.blendEquation=fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=Ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=oc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Li,this.stencilZFail=Li,this.stencilZPass=Li,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ji&&(i.blending=this.blending),this.side!==In&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Zo&&(i.blendSrc=this.blendSrc),this.blendDst!==Ko&&(i.blendDst=this.blendDst),this.blendEquation!==fi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ms&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==oc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Li&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Li&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Li&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){let o=[];for(let a in s){let c=s[a];delete c.metadata,o.push(c)}return o}if(t){let s=r(e.textures),o=r(e.images);s.length>0&&(i.textures=s),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},ti=class extends ei{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Dn,this.combine=La,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var At=new R,ss=new Ue,Ut=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=ac,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Jn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return Ef("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ss.fromBufferAttribute(this,t),ss.applyMatrix3(e),this.setXY(t,ss.x,ss.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.applyMatrix3(e),this.setXYZ(t,At.x,At.y,At.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.applyMatrix4(e),this.setXYZ(t,At.x,At.y,At.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.applyNormalMatrix(e),this.setXYZ(t,At.x,At.y,At.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.transformDirection(e),this.setXYZ(t,At.x,At.y,At.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Zi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=$t(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Zi(t,this.array)),t}setX(e,t){return this.normalized&&(t=$t(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Zi(t,this.array)),t}setY(e,t){return this.normalized&&(t=$t(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Zi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=$t(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Zi(t,this.array)),t}setW(e,t){return this.normalized&&(t=$t(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=$t(t,this.array),i=$t(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=$t(t,this.array),i=$t(i,this.array),r=$t(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=$t(t,this.array),i=$t(i,this.array),r=$t(r,this.array),s=$t(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ac&&(e.usage=this.usage),e}};var Is=class extends Ut{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Ps=class extends Ut{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var yt=class extends Ut{constructor(e,t,i){super(new Float32Array(e),t,i)}},Of=0,un=new Ke,Oo=new Xt,Hi=new R,on=new jt,Er=new jt,Lt=new R,Ot=class n extends Ln{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Of++}),this.uuid=ur(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(pu(e)?Ps:Is)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Qe().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return un.makeRotationFromQuaternion(e),this.applyMatrix4(un),this}rotateX(e){return un.makeRotationX(e),this.applyMatrix4(un),this}rotateY(e){return un.makeRotationY(e),this.applyMatrix4(un),this}rotateZ(e){return un.makeRotationZ(e),this.applyMatrix4(un),this}translate(e,t,i){return un.makeTranslation(e,t,i),this.applyMatrix4(un),this}scale(e,t,i){return un.makeScale(e,t,i),this.applyMatrix4(un),this}lookAt(e){return Oo.lookAt(e),Oo.updateMatrix(),this.applyMatrix4(Oo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Hi).negate(),this.translate(Hi.x,Hi.y,Hi.z),this}setFromPoints(e){let t=[];for(let i=0,r=e.length;i<r;i++){let s=e[i];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new yt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new jt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){let s=t[i];on.setFromBufferAttribute(s),this.morphTargetsRelative?(Lt.addVectors(this.boundingBox.min,on.min),this.boundingBox.expandByPoint(Lt),Lt.addVectors(this.boundingBox.max,on.max),this.boundingBox.expandByPoint(Lt)):(this.boundingBox.expandByPoint(on.min),this.boundingBox.expandByPoint(on.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new sr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(e){let i=this.boundingSphere.center;if(on.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];Er.setFromBufferAttribute(a),this.morphTargetsRelative?(Lt.addVectors(on.min,Er.min),on.expandByPoint(Lt),Lt.addVectors(on.max,Er.max),on.expandByPoint(Lt)):(on.expandByPoint(Er.min),on.expandByPoint(Er.max))}on.getCenter(i);let r=0;for(let s=0,o=e.count;s<o;s++)Lt.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(Lt));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Lt.fromBufferAttribute(a,l),c&&(Hi.fromBufferAttribute(e,l),Lt.add(Hi)),r=Math.max(r,i.distanceToSquared(Lt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ut(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let P=0;P<i.count;P++)a[P]=new R,c[P]=new R;let l=new R,u=new R,d=new R,h=new Ue,m=new Ue,x=new Ue,g=new R,p=new R;function f(P,S,y){l.fromBufferAttribute(i,P),u.fromBufferAttribute(i,S),d.fromBufferAttribute(i,y),h.fromBufferAttribute(s,P),m.fromBufferAttribute(s,S),x.fromBufferAttribute(s,y),u.sub(l),d.sub(l),m.sub(h),x.sub(h);let L=1/(m.x*x.y-x.x*m.y);isFinite(L)&&(g.copy(u).multiplyScalar(x.y).addScaledVector(d,-m.y).multiplyScalar(L),p.copy(d).multiplyScalar(m.x).addScaledVector(u,-x.x).multiplyScalar(L),a[P].add(g),a[S].add(g),a[y].add(g),c[P].add(p),c[S].add(p),c[y].add(p))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let P=0,S=w.length;P<S;++P){let y=w[P],L=y.start,W=y.count;for(let D=L,G=L+W;D<G;D+=3)f(e.getX(D+0),e.getX(D+1),e.getX(D+2))}let M=new R,E=new R,N=new R,A=new R;function T(P){N.fromBufferAttribute(r,P),A.copy(N);let S=a[P];M.copy(S),M.sub(N.multiplyScalar(N.dot(S))).normalize(),E.crossVectors(A,S);let L=E.dot(c[P])<0?-1:1;o.setXYZW(P,M.x,M.y,M.z,L)}for(let P=0,S=w.length;P<S;++P){let y=w[P],L=y.start,W=y.count;for(let D=L,G=L+W;D<G;D+=3)T(e.getX(D+0)),T(e.getX(D+1)),T(e.getX(D+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ut(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,m=i.count;h<m;h++)i.setXYZ(h,0,0,0);let r=new R,s=new R,o=new R,a=new R,c=new R,l=new R,u=new R,d=new R;if(e)for(let h=0,m=e.count;h<m;h+=3){let x=e.getX(h+0),g=e.getX(h+1),p=e.getX(h+2);r.fromBufferAttribute(t,x),s.fromBufferAttribute(t,g),o.fromBufferAttribute(t,p),u.subVectors(o,s),d.subVectors(r,s),u.cross(d),a.fromBufferAttribute(i,x),c.fromBufferAttribute(i,g),l.fromBufferAttribute(i,p),a.add(u),c.add(u),l.add(u),i.setXYZ(x,a.x,a.y,a.z),i.setXYZ(g,c.x,c.y,c.z),i.setXYZ(p,l.x,l.y,l.z)}else for(let h=0,m=t.count;h<m;h+=3)r.fromBufferAttribute(t,h+0),s.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),u.subVectors(o,s),d.subVectors(r,s),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Lt.fromBufferAttribute(e,t),Lt.normalize(),e.setXYZ(t,Lt.x,Lt.y,Lt.z)}toNonIndexed(){function e(a,c){let l=a.array,u=a.itemSize,d=a.normalized,h=new l.constructor(c.length*u),m=0,x=0;for(let g=0,p=c.length;g<p;g++){a.isInterleavedBufferAttribute?m=c[g]*a.data.stride+a.offset:m=c[g]*u;for(let f=0;f<u;f++)h[x++]=l[m++]}return new Ut(h,u,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,r=this.attributes;for(let a in r){let c=r[a],l=e(c,i);t.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let c=[],l=s[a];for(let u=0,d=l.length;u<d;u++){let h=l[u],m=e(h,i);c.push(m)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let c in i){let l=i[c];e.data.attributes[c]=l.toJSON(e.data)}let r={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let d=0,h=l.length;d<h;d++){let m=l[d];u.push(m.toJSON(e.data))}u.length>0&&(r[c]=u,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone(t));let r=e.attributes;for(let l in r){let u=r[l];this.setAttribute(l,u.clone(t))}let s=e.morphAttributes;for(let l in s){let u=[],d=s[l];for(let h=0,m=d.length;h<m;h++)u.push(d[h].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,u=o.length;l<u;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mc=new Ke,li=new gi,os=new sr,Sc=new R,Gi=new R,Wi=new R,Xi=new R,Bo=new R,as=new R,ls=new Ue,cs=new Ue,us=new Ue,bc=new R,wc=new R,Ec=new R,hs=new R,ds=new R,Nt=class extends Xt{constructor(e=new Ot,t=new ti){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(s&&a){as.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let u=a[c],d=s[c];u!==0&&(Bo.fromBufferAttribute(d,e),o?as.addScaledVector(Bo,u):as.addScaledVector(Bo.sub(t),u))}t.add(as)}return t}raycast(e,t){let i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),os.copy(i.boundingSphere),os.applyMatrix4(s),li.copy(e.ray).recast(e.near),!(os.containsPoint(li.origin)===!1&&(li.intersectSphere(os,Sc)===null||li.origin.distanceToSquared(Sc)>(e.far-e.near)**2))&&(Mc.copy(s).invert(),li.copy(e.ray).applyMatrix4(Mc),!(i.boundingBox!==null&&li.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,li)))}_computeIntersections(e,t,i){let r,s=this.geometry,o=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,u=s.attributes.uv1,d=s.attributes.normal,h=s.groups,m=s.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,g=h.length;x<g;x++){let p=h[x],f=o[p.materialIndex],w=Math.max(p.start,m.start),M=Math.min(a.count,Math.min(p.start+p.count,m.start+m.count));for(let E=w,N=M;E<N;E+=3){let A=a.getX(E),T=a.getX(E+1),P=a.getX(E+2);r=fs(this,f,e,i,l,u,d,A,T,P),r&&(r.faceIndex=Math.floor(E/3),r.face.materialIndex=p.materialIndex,t.push(r))}}else{let x=Math.max(0,m.start),g=Math.min(a.count,m.start+m.count);for(let p=x,f=g;p<f;p+=3){let w=a.getX(p),M=a.getX(p+1),E=a.getX(p+2);r=fs(this,o,e,i,l,u,d,w,M,E),r&&(r.faceIndex=Math.floor(p/3),t.push(r))}}else if(c!==void 0)if(Array.isArray(o))for(let x=0,g=h.length;x<g;x++){let p=h[x],f=o[p.materialIndex],w=Math.max(p.start,m.start),M=Math.min(c.count,Math.min(p.start+p.count,m.start+m.count));for(let E=w,N=M;E<N;E+=3){let A=E,T=E+1,P=E+2;r=fs(this,f,e,i,l,u,d,A,T,P),r&&(r.faceIndex=Math.floor(E/3),r.face.materialIndex=p.materialIndex,t.push(r))}}else{let x=Math.max(0,m.start),g=Math.min(c.count,m.start+m.count);for(let p=x,f=g;p<f;p+=3){let w=p,M=p+1,E=p+2;r=fs(this,o,e,i,l,u,d,w,M,E),r&&(r.faceIndex=Math.floor(p/3),t.push(r))}}}};function Bf(n,e,t,i,r,s,o,a){let c;if(e.side===tn?c=i.intersectTriangle(o,s,r,!0,a):c=i.intersectTriangle(r,s,o,e.side===In,a),c===null)return null;ds.copy(a),ds.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(ds);return l<t.near||l>t.far?null:{distance:l,point:ds.clone(),object:n}}function fs(n,e,t,i,r,s,o,a,c,l){n.getVertexPosition(a,Gi),n.getVertexPosition(c,Wi),n.getVertexPosition(l,Xi);let u=Bf(n,e,t,i,Gi,Wi,Xi,hs);if(u){r&&(ls.fromBufferAttribute(r,a),cs.fromBufferAttribute(r,c),us.fromBufferAttribute(r,l),u.uv=Ki.getInterpolation(hs,Gi,Wi,Xi,ls,cs,us,new Ue)),s&&(ls.fromBufferAttribute(s,a),cs.fromBufferAttribute(s,c),us.fromBufferAttribute(s,l),u.uv1=Ki.getInterpolation(hs,Gi,Wi,Xi,ls,cs,us,new Ue)),o&&(bc.fromBufferAttribute(o,a),wc.fromBufferAttribute(o,c),Ec.fromBufferAttribute(o,l),u.normal=Ki.getInterpolation(hs,Gi,Wi,Xi,bc,wc,Ec,new R),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new R,materialIndex:0};Ki.getNormal(Gi,Wi,Xi,d.normal),u.face=d}return u}var Ur=class n extends Ot{constructor(e=1,t=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let c=[],l=[],u=[],d=[],h=0,m=0;x("z","y","x",-1,-1,i,t,e,o,s,0),x("z","y","x",1,-1,i,t,-e,o,s,1),x("x","z","y",1,1,e,i,t,r,o,2),x("x","z","y",1,-1,e,i,-t,r,o,3),x("x","y","z",1,-1,e,t,i,r,s,4),x("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(c),this.setAttribute("position",new yt(l,3)),this.setAttribute("normal",new yt(u,3)),this.setAttribute("uv",new yt(d,2));function x(g,p,f,w,M,E,N,A,T,P,S){let y=E/T,L=N/P,W=E/2,D=N/2,G=A/2,ee=T+1,U=P+1,z=0,B=0,J=new R;for(let te=0;te<U;te++){let ie=te*L-D;for(let xe=0;xe<ee;xe++){let re=xe*y-W;J[g]=re*w,J[p]=ie*M,J[f]=G,l.push(J.x,J.y,J.z),J[g]=0,J[p]=0,J[f]=A>0?1:-1,u.push(J.x,J.y,J.z),d.push(xe/T),d.push(1-te/P),z+=1}}for(let te=0;te<P;te++)for(let ie=0;ie<T;ie++){let xe=h+ie+ee*te,re=h+ie+ee*(te+1),F=h+(ie+1)+ee*(te+1),X=h+(ie+1)+ee*te;c.push(xe,re,X),c.push(re,F,X),B+=6}a.addGroup(m,B,S),m+=B,h+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function or(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let r=n[t][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone():Array.isArray(r)?e[t][i]=r.slice():e[t][i]=r}}return e}function Zt(n){let e={};for(let t=0;t<n.length;t++){let i=or(n[t]);for(let r in i)e[r]=i[r]}return e}function zf(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function gu(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ut.workingColorSpace}var kf={clone:or,merge:Zt},Vf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Hf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,hn=class extends ei{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Vf,this.fragmentShader=Hf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=or(e.uniforms),this.uniformsGroups=zf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Ls=class extends Xt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ke,this.projectionMatrix=new Ke,this.projectionMatrixInverse=new Ke,this.coordinateSystem=Wn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},jn=new R,Tc=new Ue,Ac=new Ue,Gt=class extends Ls{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Lr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Cr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Lr*2*Math.atan(Math.tan(Cr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(jn.x,jn.y).multiplyScalar(-e/jn.z),jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(jn.x,jn.y).multiplyScalar(-e/jn.z)}getViewSize(e,t){return this.getViewBounds(e,Tc,Ac),t.subVectors(Ac,Tc)}setViewOffset(e,t,i,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Cr*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;s+=o.offsetX*r/c,t-=o.offsetY*i/l,r*=o.width/c,i*=o.height/l}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},qi=-90,Yi=1,ia=class extends Xt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Gt(qi,Yi,e,t);r.layers=this.layers,this.add(r);let s=new Gt(qi,Yi,e,t);s.layers=this.layers,this.add(s);let o=new Gt(qi,Yi,e,t);o.layers=this.layers,this.add(o);let a=new Gt(qi,Yi,e,t);a.layers=this.layers,this.add(a);let c=new Gt(qi,Yi,e,t);c.layers=this.layers,this.add(c);let l=new Gt(qi,Yi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,r,s,o,a,c]=t;for(let l of t)this.remove(l);if(e===Wn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Cs)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,c,l,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,r),e.render(t,s),e.setRenderTarget(i,1,r),e.render(t,o),e.setRenderTarget(i,2,r),e.render(t,a),e.setRenderTarget(i,3,r),e.render(t,c),e.setRenderTarget(i,4,r),e.render(t,l),i.texture.generateMipmaps=g,e.setRenderTarget(i,5,r),e.render(t,u),e.setRenderTarget(d,h,m),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},Ds=class extends Kt{constructor(e,t,i,r,s,o,a,c,l,u){e=e!==void 0?e:[],t=t!==void 0?t:nr,super(e,t,i,r,s,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ra=class extends Xn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new Ds(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:bt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ur(5,5,5),s=new hn({name:"CubemapFromEquirect",uniforms:or(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:tn,blending:Qn});s.uniforms.tEquirect.value=t;let o=new Nt(r,s),a=t.minFilter;return t.minFilter===Ft&&(t.minFilter=bt),new ia(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,i,r){let s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,r);e.setRenderTarget(s)}},zo=new R,Gf=new R,Wf=new Qe,Qt=class{constructor(e=new R(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let r=zo.subVectors(i,t).cross(Gf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(zo),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Wf.getNormalMatrix(e),r=this.coplanarPoint(zo).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ci=new sr,ps=new R,Fr=class{constructor(e=new Qt,t=new Qt,i=new Qt,r=new Qt,s=new Qt,o=new Qt){this.planes=[e,t,i,r,s,o]}set(e,t,i,r,s,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Wn){let i=this.planes,r=e.elements,s=r[0],o=r[1],a=r[2],c=r[3],l=r[4],u=r[5],d=r[6],h=r[7],m=r[8],x=r[9],g=r[10],p=r[11],f=r[12],w=r[13],M=r[14],E=r[15];if(i[0].setComponents(c-s,h-l,p-m,E-f).normalize(),i[1].setComponents(c+s,h+l,p+m,E+f).normalize(),i[2].setComponents(c+o,h+u,p+x,E+w).normalize(),i[3].setComponents(c-o,h-u,p-x,E-w).normalize(),i[4].setComponents(c-a,h-d,p-g,E-M).normalize(),t===Wn)i[5].setComponents(c+a,h+d,p+g,E+M).normalize();else if(t===Cs)i[5].setComponents(a,d,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ci.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ci.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ci)}intersectsSprite(e){return ci.center.set(0,0,0),ci.radius=.7071067811865476,ci.applyMatrix4(e.matrixWorld),this.intersectsSphere(ci)}intersectsSphere(e){let t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let r=t[i];if(ps.x=r.normal.x>0?e.max.x:e.min.x,ps.y=r.normal.y>0?e.max.y:e.min.y,ps.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ps)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function xu(){let n=null,e=!1,t=null,i=null;function r(s,o){t(s,o),i=n.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function Xf(n){let e=new WeakMap;function t(a,c){let l=a.array,u=a.usage,d=l.byteLength,h=n.createBuffer();n.bindBuffer(c,h),n.bufferData(c,l,u),a.onUploadCallback();let m;if(l instanceof Float32Array)m=n.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?m=n.HALF_FLOAT:m=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=n.SHORT;else if(l instanceof Uint32Array)m=n.UNSIGNED_INT;else if(l instanceof Int32Array)m=n.INT;else if(l instanceof Int8Array)m=n.BYTE;else if(l instanceof Uint8Array)m=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:h,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,c,l){let u=c.array,d=c._updateRange,h=c.updateRanges;if(n.bindBuffer(l,a),d.count===-1&&h.length===0&&n.bufferSubData(l,0,u),h.length!==0){for(let m=0,x=h.length;m<x;m++){let g=h[m];n.bufferSubData(l,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}d.count!==-1&&(n.bufferSubData(l,d.offset*u.BYTES_PER_ELEMENT,u,d.offset,d.count),d.count=-1),c.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(n.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isGLBufferAttribute){let u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,a,c),l.version=a.version}}return{get:r,remove:s,update:o}}var ar=class n extends Ot{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};let s=e/2,o=t/2,a=Math.floor(i),c=Math.floor(r),l=a+1,u=c+1,d=e/a,h=t/c,m=[],x=[],g=[],p=[];for(let f=0;f<u;f++){let w=f*h-o;for(let M=0;M<l;M++){let E=M*d-s;x.push(E,-w,0),g.push(0,0,1),p.push(M/a),p.push(1-f/c)}}for(let f=0;f<c;f++)for(let w=0;w<a;w++){let M=w+l*f,E=w+l*(f+1),N=w+1+l*(f+1),A=w+1+l*f;m.push(M,E,A),m.push(E,N,A)}this.setIndex(m),this.setAttribute("position",new yt(x,3)),this.setAttribute("normal",new yt(g,3)),this.setAttribute("uv",new yt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},qf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Yf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,$f=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Zf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Jf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Qf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ep=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,np=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ip=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,sp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,op=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ap=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,lp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,cp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,up=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,hp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,dp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,fp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,pp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,mp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,gp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,xp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,vp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,yp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,_p=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Mp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sp="gl_FragColor = linearToOutputTexel( gl_FragColor );",bp=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,wp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Ep=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Tp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ap=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Rp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ip=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Pp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Lp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Dp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Np=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Up=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Op=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Bp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,zp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,kp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Hp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Gp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Wp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Xp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,qp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Yp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,$p=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Zp=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Kp=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Jp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Qp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,em=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,tm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,im=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[MORPHTARGETS_COUNT];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,sm=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,om=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,am=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
	#endif
	#ifdef MORPHTARGETS_TEXTURE
		#ifndef USE_INSTANCING_MORPH
			uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		#endif
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,lm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,cm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,um=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,hm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,pm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,mm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,gm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,xm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,vm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ym=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_m=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Mm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Sm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,wm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Em=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Tm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Am=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return shadow;
	}
#endif`,Cm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Rm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Im=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Pm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Lm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Dm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Nm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Um=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Fm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Om=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Bm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,zm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,km=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Hm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Gm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Wm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Xm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,qm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ym=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$m=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Km=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Jm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Qm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,eg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ng=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ig=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,og=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ag=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ug=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,dg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,fg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,pg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,gg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,_g=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Mg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,bg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Je={alphahash_fragment:qf,alphahash_pars_fragment:Yf,alphamap_fragment:$f,alphamap_pars_fragment:Zf,alphatest_fragment:Kf,alphatest_pars_fragment:jf,aomap_fragment:Jf,aomap_pars_fragment:Qf,batching_pars_vertex:ep,batching_vertex:tp,begin_vertex:np,beginnormal_vertex:ip,bsdfs:rp,iridescence_fragment:sp,bumpmap_pars_fragment:op,clipping_planes_fragment:ap,clipping_planes_pars_fragment:lp,clipping_planes_pars_vertex:cp,clipping_planes_vertex:up,color_fragment:hp,color_pars_fragment:dp,color_pars_vertex:fp,color_vertex:pp,common:mp,cube_uv_reflection_fragment:gp,defaultnormal_vertex:xp,displacementmap_pars_vertex:vp,displacementmap_vertex:yp,emissivemap_fragment:_p,emissivemap_pars_fragment:Mp,colorspace_fragment:Sp,colorspace_pars_fragment:bp,envmap_fragment:wp,envmap_common_pars_fragment:Ep,envmap_pars_fragment:Tp,envmap_pars_vertex:Ap,envmap_physical_pars_fragment:Bp,envmap_vertex:Cp,fog_vertex:Rp,fog_pars_vertex:Ip,fog_fragment:Pp,fog_pars_fragment:Lp,gradientmap_pars_fragment:Dp,lightmap_pars_fragment:Np,lights_lambert_fragment:Up,lights_lambert_pars_fragment:Fp,lights_pars_begin:Op,lights_toon_fragment:zp,lights_toon_pars_fragment:kp,lights_phong_fragment:Vp,lights_phong_pars_fragment:Hp,lights_physical_fragment:Gp,lights_physical_pars_fragment:Wp,lights_fragment_begin:Xp,lights_fragment_maps:qp,lights_fragment_end:Yp,logdepthbuf_fragment:$p,logdepthbuf_pars_fragment:Zp,logdepthbuf_pars_vertex:Kp,logdepthbuf_vertex:jp,map_fragment:Jp,map_pars_fragment:Qp,map_particle_fragment:em,map_particle_pars_fragment:tm,metalnessmap_fragment:nm,metalnessmap_pars_fragment:im,morphinstance_vertex:rm,morphcolor_vertex:sm,morphnormal_vertex:om,morphtarget_pars_vertex:am,morphtarget_vertex:lm,normal_fragment_begin:cm,normal_fragment_maps:um,normal_pars_fragment:hm,normal_pars_vertex:dm,normal_vertex:fm,normalmap_pars_fragment:pm,clearcoat_normal_fragment_begin:mm,clearcoat_normal_fragment_maps:gm,clearcoat_pars_fragment:xm,iridescence_pars_fragment:vm,opaque_fragment:ym,packing:_m,premultiplied_alpha_fragment:Mm,project_vertex:Sm,dithering_fragment:bm,dithering_pars_fragment:wm,roughnessmap_fragment:Em,roughnessmap_pars_fragment:Tm,shadowmap_pars_fragment:Am,shadowmap_pars_vertex:Cm,shadowmap_vertex:Rm,shadowmask_pars_fragment:Im,skinbase_vertex:Pm,skinning_pars_vertex:Lm,skinning_vertex:Dm,skinnormal_vertex:Nm,specularmap_fragment:Um,specularmap_pars_fragment:Fm,tonemapping_fragment:Om,tonemapping_pars_fragment:Bm,transmission_fragment:zm,transmission_pars_fragment:km,uv_pars_fragment:Vm,uv_pars_vertex:Hm,uv_vertex:Gm,worldpos_vertex:Wm,background_vert:Xm,background_frag:qm,backgroundCube_vert:Ym,backgroundCube_frag:$m,cube_vert:Zm,cube_frag:Km,depth_vert:jm,depth_frag:Jm,distanceRGBA_vert:Qm,distanceRGBA_frag:eg,equirect_vert:tg,equirect_frag:ng,linedashed_vert:ig,linedashed_frag:rg,meshbasic_vert:sg,meshbasic_frag:og,meshlambert_vert:ag,meshlambert_frag:lg,meshmatcap_vert:cg,meshmatcap_frag:ug,meshnormal_vert:hg,meshnormal_frag:dg,meshphong_vert:fg,meshphong_frag:pg,meshphysical_vert:mg,meshphysical_frag:gg,meshtoon_vert:xg,meshtoon_frag:vg,points_vert:yg,points_frag:_g,shadow_vert:Mg,shadow_frag:Sg,sprite_vert:bg,sprite_frag:wg},ve={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qe}},envmap:{envMap:{value:null},envMapRotation:{value:new Qe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qe},normalScale:{value:new Ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0},uvTransform:{value:new Qe}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}}},Cn={basic:{uniforms:Zt([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.fog]),vertexShader:Je.meshbasic_vert,fragmentShader:Je.meshbasic_frag},lambert:{uniforms:Zt([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Je.meshlambert_vert,fragmentShader:Je.meshlambert_frag},phong:{uniforms:Zt([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30}}]),vertexShader:Je.meshphong_vert,fragmentShader:Je.meshphong_frag},standard:{uniforms:Zt([ve.common,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.roughnessmap,ve.metalnessmap,ve.fog,ve.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag},toon:{uniforms:Zt([ve.common,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.gradientmap,ve.fog,ve.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Je.meshtoon_vert,fragmentShader:Je.meshtoon_frag},matcap:{uniforms:Zt([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,{matcap:{value:null}}]),vertexShader:Je.meshmatcap_vert,fragmentShader:Je.meshmatcap_frag},points:{uniforms:Zt([ve.points,ve.fog]),vertexShader:Je.points_vert,fragmentShader:Je.points_frag},dashed:{uniforms:Zt([ve.common,ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Je.linedashed_vert,fragmentShader:Je.linedashed_frag},depth:{uniforms:Zt([ve.common,ve.displacementmap]),vertexShader:Je.depth_vert,fragmentShader:Je.depth_frag},normal:{uniforms:Zt([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,{opacity:{value:1}}]),vertexShader:Je.meshnormal_vert,fragmentShader:Je.meshnormal_frag},sprite:{uniforms:Zt([ve.sprite,ve.fog]),vertexShader:Je.sprite_vert,fragmentShader:Je.sprite_frag},background:{uniforms:{uvTransform:{value:new Qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Je.background_vert,fragmentShader:Je.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qe}},vertexShader:Je.backgroundCube_vert,fragmentShader:Je.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Je.cube_vert,fragmentShader:Je.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Je.equirect_vert,fragmentShader:Je.equirect_frag},distanceRGBA:{uniforms:Zt([ve.common,ve.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Je.distanceRGBA_vert,fragmentShader:Je.distanceRGBA_frag},shadow:{uniforms:Zt([ve.lights,ve.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Je.shadow_vert,fragmentShader:Je.shadow_frag}};Cn.physical={uniforms:Zt([Cn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qe},clearcoatNormalScale:{value:new Ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qe},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qe},transmissionSamplerSize:{value:new Ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qe},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qe},anisotropyVector:{value:new Ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qe}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag};var ms={r:0,b:0,g:0},ui=new Dn,Eg=new Ke;function Tg(n,e,t,i,r,s,o){let a=new Ze(0),c=s===!0?0:1,l,u,d=null,h=0,m=null;function x(w){let M=w.isScene===!0?w.background:null;return M&&M.isTexture&&(M=(w.backgroundBlurriness>0?t:e).get(M)),M}function g(w){let M=!1,E=x(w);E===null?f(a,c):E&&E.isColor&&(f(E,1),M=!0);let N=n.xr.getEnvironmentBlendMode();N==="additive"?i.buffers.color.setClear(0,0,0,1,o):N==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||M)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil)}function p(w,M){let E=x(M);E&&(E.isCubeTexture||E.mapping===Zs)?(u===void 0&&(u=new Nt(new Ur(1,1,1),new hn({name:"BackgroundCubeMaterial",uniforms:or(Cn.backgroundCube.uniforms),vertexShader:Cn.backgroundCube.vertexShader,fragmentShader:Cn.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(N,A,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(u)),ui.copy(M.backgroundRotation),ui.x*=-1,ui.y*=-1,ui.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(ui.y*=-1,ui.z*=-1),u.material.uniforms.envMap.value=E,u.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(Eg.makeRotationFromEuler(ui)),u.material.toneMapped=ut.getTransfer(E.colorSpace)!==pt,(d!==E||h!==E.version||m!==n.toneMapping)&&(u.material.needsUpdate=!0,d=E,h=E.version,m=n.toneMapping),u.layers.enableAll(),w.unshift(u,u.geometry,u.material,0,0,null)):E&&E.isTexture&&(l===void 0&&(l=new Nt(new ar(2,2),new hn({name:"BackgroundMaterial",uniforms:or(Cn.background.uniforms),vertexShader:Cn.background.vertexShader,fragmentShader:Cn.background.fragmentShader,side:In,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=E,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=ut.getTransfer(E.colorSpace)!==pt,E.matrixAutoUpdate===!0&&E.updateMatrix(),l.material.uniforms.uvTransform.value.copy(E.matrix),(d!==E||h!==E.version||m!==n.toneMapping)&&(l.material.needsUpdate=!0,d=E,h=E.version,m=n.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function f(w,M){w.getRGB(ms,gu(n)),i.buffers.color.setClear(ms.r,ms.g,ms.b,M,o)}return{getClearColor:function(){return a},setClearColor:function(w,M=1){a.set(w),c=M,f(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(w){c=w,f(a,c)},render:g,addToRenderList:p}}function Ag(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=h(null),s=r,o=!1;function a(y,L,W,D,G){let ee=!1,U=d(D,W,L);s!==U&&(s=U,l(s.object)),ee=m(y,D,W,G),ee&&x(y,D,W,G),G!==null&&e.update(G,n.ELEMENT_ARRAY_BUFFER),(ee||o)&&(o=!1,E(y,L,W,D),G!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function c(){return n.createVertexArray()}function l(y){return n.bindVertexArray(y)}function u(y){return n.deleteVertexArray(y)}function d(y,L,W){let D=W.wireframe===!0,G=i[y.id];G===void 0&&(G={},i[y.id]=G);let ee=G[L.id];ee===void 0&&(ee={},G[L.id]=ee);let U=ee[D];return U===void 0&&(U=h(c()),ee[D]=U),U}function h(y){let L=[],W=[],D=[];for(let G=0;G<t;G++)L[G]=0,W[G]=0,D[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:W,attributeDivisors:D,object:y,attributes:{},index:null}}function m(y,L,W,D){let G=s.attributes,ee=L.attributes,U=0,z=W.getAttributes();for(let B in z)if(z[B].location>=0){let te=G[B],ie=ee[B];if(ie===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&(ie=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&(ie=y.instanceColor)),te===void 0||te.attribute!==ie||ie&&te.data!==ie.data)return!0;U++}return s.attributesNum!==U||s.index!==D}function x(y,L,W,D){let G={},ee=L.attributes,U=0,z=W.getAttributes();for(let B in z)if(z[B].location>=0){let te=ee[B];te===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&(te=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&(te=y.instanceColor));let ie={};ie.attribute=te,te&&te.data&&(ie.data=te.data),G[B]=ie,U++}s.attributes=G,s.attributesNum=U,s.index=D}function g(){let y=s.newAttributes;for(let L=0,W=y.length;L<W;L++)y[L]=0}function p(y){f(y,0)}function f(y,L){let W=s.newAttributes,D=s.enabledAttributes,G=s.attributeDivisors;W[y]=1,D[y]===0&&(n.enableVertexAttribArray(y),D[y]=1),G[y]!==L&&(n.vertexAttribDivisor(y,L),G[y]=L)}function w(){let y=s.newAttributes,L=s.enabledAttributes;for(let W=0,D=L.length;W<D;W++)L[W]!==y[W]&&(n.disableVertexAttribArray(W),L[W]=0)}function M(y,L,W,D,G,ee,U){U===!0?n.vertexAttribIPointer(y,L,W,G,ee):n.vertexAttribPointer(y,L,W,D,G,ee)}function E(y,L,W,D){g();let G=D.attributes,ee=W.getAttributes(),U=L.defaultAttributeValues;for(let z in ee){let B=ee[z];if(B.location>=0){let J=G[z];if(J===void 0&&(z==="instanceMatrix"&&y.instanceMatrix&&(J=y.instanceMatrix),z==="instanceColor"&&y.instanceColor&&(J=y.instanceColor)),J!==void 0){let te=J.normalized,ie=J.itemSize,xe=e.get(J);if(xe===void 0)continue;let re=xe.buffer,F=xe.type,X=xe.bytesPerElement,q=F===n.INT||F===n.UNSIGNED_INT||J.gpuType===Ks;if(J.isInterleavedBufferAttribute){let j=J.data,me=j.stride,Se=J.offset;if(j.isInstancedInterleavedBuffer){for(let k=0;k<B.locationSize;k++)f(B.location+k,j.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let k=0;k<B.locationSize;k++)p(B.location+k);n.bindBuffer(n.ARRAY_BUFFER,re);for(let k=0;k<B.locationSize;k++)M(B.location+k,ie/B.locationSize,F,te,me*X,(Se+ie/B.locationSize*k)*X,q)}else{if(J.isInstancedBufferAttribute){for(let j=0;j<B.locationSize;j++)f(B.location+j,J.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let j=0;j<B.locationSize;j++)p(B.location+j);n.bindBuffer(n.ARRAY_BUFFER,re);for(let j=0;j<B.locationSize;j++)M(B.location+j,ie/B.locationSize,F,te,ie*X,ie/B.locationSize*j*X,q)}}else if(U!==void 0){let te=U[z];if(te!==void 0)switch(te.length){case 2:n.vertexAttrib2fv(B.location,te);break;case 3:n.vertexAttrib3fv(B.location,te);break;case 4:n.vertexAttrib4fv(B.location,te);break;default:n.vertexAttrib1fv(B.location,te)}}}}w()}function N(){P();for(let y in i){let L=i[y];for(let W in L){let D=L[W];for(let G in D)u(D[G].object),delete D[G];delete L[W]}delete i[y]}}function A(y){if(i[y.id]===void 0)return;let L=i[y.id];for(let W in L){let D=L[W];for(let G in D)u(D[G].object),delete D[G];delete L[W]}delete i[y.id]}function T(y){for(let L in i){let W=i[L];if(W[y.id]===void 0)continue;let D=W[y.id];for(let G in D)u(D[G].object),delete D[G];delete W[y.id]}}function P(){S(),o=!0,s!==r&&(s=r,l(s.object))}function S(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:P,resetDefaultState:S,dispose:N,releaseStatesOfGeometry:A,releaseStatesOfProgram:T,initAttributes:g,enableAttribute:p,disableUnusedAttributes:w}}function Cg(n,e,t){let i;function r(l){i=l}function s(l,u){n.drawArrays(i,l,u),t.update(u,i,1)}function o(l,u,d){d!==0&&(n.drawArraysInstanced(i,l,u,d),t.update(u,i,d))}function a(l,u,d){if(d===0)return;let h=e.get("WEBGL_multi_draw");if(h===null)for(let m=0;m<d;m++)this.render(l[m],u[m]);else{h.multiDrawArraysWEBGL(i,l,0,u,0,d);let m=0;for(let x=0;x<d;x++)m+=u[x];t.update(m,i,1)}}function c(l,u,d,h){if(d===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let x=0;x<l.length;x++)o(l[x],u[x],h[x]);else{m.multiDrawArraysInstancedWEBGL(i,l,0,u,0,h,0,d);let x=0;for(let g=0;g<d;g++)x+=u[g];for(let g=0;g<h.length;g++)t.update(x,i,h[g])}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Rg(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(A){return!(A!==Wt&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let T=A===js&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==ln&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Jn&&!T)}function c(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let d=t.logarithmicDepthBuffer===!0,h=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),f=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),w=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),E=m>0,N=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,maxTextures:h,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:f,maxVaryings:w,maxFragmentUniforms:M,vertexTextures:E,maxSamples:N}}function Ig(n){let e=this,t=null,i=0,r=!1,s=!1,o=new Qt,a=new Qe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let m=d.length!==0||h||i!==0||r;return r=h,i=d.length,m},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,m){let x=d.clippingPlanes,g=d.clipIntersection,p=d.clipShadows,f=n.get(d);if(!r||x===null||x.length===0||s&&!p)s?u(null):l();else{let w=s?0:i,M=w*4,E=f.clippingState||null;c.value=E,E=u(x,h,M,m);for(let N=0;N!==M;++N)E[N]=t[N];f.clippingState=E,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=w}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,h,m,x){let g=d!==null?d.length:0,p=null;if(g!==0){if(p=c.value,x!==!0||p===null){let f=m+g*4,w=h.matrixWorldInverse;a.getNormalMatrix(w),(p===null||p.length<f)&&(p=new Float32Array(f));for(let M=0,E=m;M!==g;++M,E+=4)o.copy(d[M]).applyMatrix4(w,a),o.normal.toArray(p,E),p[E+3]=o.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,p}}function Pg(n){let e=new WeakMap;function t(o,a){return a===jo?o.mapping=nr:a===Jo&&(o.mapping=ir),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===jo||a===Jo)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new ra(c.height);return l.fromEquirectangularTexture(n,o),e.set(o,l),o.addEventListener("dispose",r),t(l.texture,o.mapping)}else return null}}return o}function r(o){let a=o.target;a.removeEventListener("dispose",r);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function s(){e=new WeakMap}return{get:i,dispose:s}}var xi=class extends Ls{constructor(e=-1,t=1,i=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=i-e,o=i+e,a=r+t,c=r-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,o=s+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ji=4,Cc=[.125,.215,.35,.446,.526,.582],pi=20,ko=new xi,Rc=new Ze,Vo=null,Ho=0,Go=0,Wo=!1,di=(1+Math.sqrt(5))/2,$i=1/di,Ic=[new R(-di,$i,0),new R(di,$i,0),new R(-$i,0,di),new R($i,0,di),new R(0,di,-$i),new R(0,di,$i),new R(-1,1,-1),new R(1,1,-1),new R(-1,1,1),new R(1,1,1)],Ns=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,r=100){Vo=this._renderer.getRenderTarget(),Ho=this._renderer.getActiveCubeFace(),Go=this._renderer.getActiveMipmapLevel(),Wo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,i,r,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Dc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Lc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Vo,Ho,Go),this._renderer.xr.enabled=Wo,e.scissorTest=!1,gs(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===nr||e.mapping===ir?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Vo=this._renderer.getRenderTarget(),Ho=this._renderer.getActiveCubeFace(),Go=this._renderer.getActiveMipmapLevel(),Wo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:bt,minFilter:bt,generateMipmaps:!1,type:js,format:Wt,colorSpace:ii,depthBuffer:!1},r=Pc(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Pc(e,t,i);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Lg(s)),this._blurMaterial=Dg(s,e,t)}return r}_compileMaterial(e){let t=new Nt(this._lodPlanes[0],e);this._renderer.compile(t,ko)}_sceneToCubeUV(e,t,i,r){let a=new Gt(90,1,t,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,h=u.toneMapping;u.getClearColor(Rc),u.toneMapping=Rn,u.autoClear=!1;let m=new ti({name:"PMREM.Background",side:tn,depthWrite:!1,depthTest:!1}),x=new Nt(new Ur,m),g=!1,p=e.background;p?p.isColor&&(m.color.copy(p),e.background=null,g=!0):(m.color.copy(Rc),g=!0);for(let f=0;f<6;f++){let w=f%3;w===0?(a.up.set(0,c[f],0),a.lookAt(l[f],0,0)):w===1?(a.up.set(0,0,c[f]),a.lookAt(0,l[f],0)):(a.up.set(0,c[f],0),a.lookAt(0,0,l[f]));let M=this._cubeSize;gs(r,w*M,f>2?M:0,M,M),u.setRenderTarget(r),g&&u.render(x,a),u.render(e,a)}x.geometry.dispose(),x.material.dispose(),u.toneMapping=h,u.autoClear=d,e.background=p}_textureToCubeUV(e,t){let i=this._renderer,r=e.mapping===nr||e.mapping===ir;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Dc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Lc());let s=r?this._cubemapMaterial:this._equirectMaterial,o=new Nt(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;let c=this._cubeSize;gs(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(o,ko)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Ic[(r-s-1)%Ic.length];this._blur(e,s-1,s,o,a)}t.autoClear=i}_blur(e,t,i,r,s){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,r,"latitudinal",s),this._halfBlur(o,e,i,i,r,"longitudinal",s)}_halfBlur(e,t,i,r,s,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,d=new Nt(this._lodPlanes[r],l),h=l.uniforms,m=this._sizeLods[i]-1,x=isFinite(s)?Math.PI/(2*m):2*Math.PI/(2*pi-1),g=s/x,p=isFinite(s)?1+Math.floor(u*g):pi;p>pi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${pi}`);let f=[],w=0;for(let T=0;T<pi;++T){let P=T/g,S=Math.exp(-P*P/2);f.push(S),T===0?w+=S:T<p&&(w+=2*S)}for(let T=0;T<f.length;T++)f[T]=f[T]/w;h.envMap.value=e.texture,h.samples.value=p,h.weights.value=f,h.latitudinal.value=o==="latitudinal",a&&(h.poleAxis.value=a);let{_lodMax:M}=this;h.dTheta.value=x,h.mipInt.value=M-i;let E=this._sizeLods[r],N=3*E*(r>M-ji?r-M+ji:0),A=4*(this._cubeSize-E);gs(t,N,A,3*E,2*E),c.setRenderTarget(t),c.render(d,ko)}};function Lg(n){let e=[],t=[],i=[],r=n,s=n-ji+1+Cc.length;for(let o=0;o<s;o++){let a=Math.pow(2,r);t.push(a);let c=1/a;o>n-ji?c=Cc[o-n+ji-1]:o===0&&(c=0),i.push(c);let l=1/(a-2),u=-l,d=1+l,h=[u,u,d,u,d,d,u,u,d,d,u,d],m=6,x=6,g=3,p=2,f=1,w=new Float32Array(g*x*m),M=new Float32Array(p*x*m),E=new Float32Array(f*x*m);for(let A=0;A<m;A++){let T=A%3*2/3-1,P=A>2?0:-1,S=[T,P,0,T+2/3,P,0,T+2/3,P+1,0,T,P,0,T+2/3,P+1,0,T,P+1,0];w.set(S,g*x*A),M.set(h,p*x*A);let y=[A,A,A,A,A,A];E.set(y,f*x*A)}let N=new Ot;N.setAttribute("position",new Ut(w,g)),N.setAttribute("uv",new Ut(M,p)),N.setAttribute("faceIndex",new Ut(E,f)),e.push(N),r>ji&&r--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Pc(n,e,t){let i=new Xn(n,e,t);return i.texture.mapping=Zs,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function gs(n,e,t,i,r){n.viewport.set(e,t,i,r),n.scissor.set(e,t,i,r)}function Dg(n,e,t){let i=new Float32Array(pi),r=new R(0,1,0);return new hn({name:"SphericalGaussianBlur",defines:{n:pi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Ua(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Qn,depthTest:!1,depthWrite:!1})}function Lc(){return new hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ua(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Qn,depthTest:!1,depthWrite:!1})}function Dc(){return new hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ua(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Qn,depthTest:!1,depthWrite:!1})}function Ua(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Ng(n){let e=new WeakMap,t=null;function i(a){if(a&&a.isTexture){let c=a.mapping,l=c===jo||c===Jo,u=c===nr||c===ir;if(l||u){let d=e.get(a),h=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==h)return t===null&&(t=new Ns(n)),d=l?t.fromEquirectangular(a,d):t.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),d.texture;if(d!==void 0)return d.texture;{let m=a.image;return l&&m&&m.height>0||u&&m&&r(m)?(t===null&&(t=new Ns(n)),d=l?t.fromEquirectangular(a):t.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),a.addEventListener("dispose",s),d.texture):null}}}return a}function r(a){let c=0,l=6;for(let u=0;u<l;u++)a[u]!==void 0&&c++;return c===l}function s(a){let c=a.target;c.removeEventListener("dispose",s);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:o}}function Ug(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let r=t(i);return r===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function Fg(n,e,t,i){let r={},s=new WeakMap;function o(d){let h=d.target;h.index!==null&&e.remove(h.index);for(let x in h.attributes)e.remove(h.attributes[x]);for(let x in h.morphAttributes){let g=h.morphAttributes[x];for(let p=0,f=g.length;p<f;p++)e.remove(g[p])}h.removeEventListener("dispose",o),delete r[h.id];let m=s.get(h);m&&(e.remove(m),s.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function a(d,h){return r[h.id]===!0||(h.addEventListener("dispose",o),r[h.id]=!0,t.memory.geometries++),h}function c(d){let h=d.attributes;for(let x in h)e.update(h[x],n.ARRAY_BUFFER);let m=d.morphAttributes;for(let x in m){let g=m[x];for(let p=0,f=g.length;p<f;p++)e.update(g[p],n.ARRAY_BUFFER)}}function l(d){let h=[],m=d.index,x=d.attributes.position,g=0;if(m!==null){let w=m.array;g=m.version;for(let M=0,E=w.length;M<E;M+=3){let N=w[M+0],A=w[M+1],T=w[M+2];h.push(N,A,A,T,T,N)}}else if(x!==void 0){let w=x.array;g=x.version;for(let M=0,E=w.length/3-1;M<E;M+=3){let N=M+0,A=M+1,T=M+2;h.push(N,A,A,T,T,N)}}else return;let p=new(pu(h)?Ps:Is)(h,1);p.version=g;let f=s.get(d);f&&e.remove(f),s.set(d,p)}function u(d){let h=s.get(d);if(h){let m=d.index;m!==null&&h.version<m.version&&l(d)}else l(d);return s.get(d)}return{get:a,update:c,getWireframeAttribute:u}}function Og(n,e,t){let i;function r(h){i=h}let s,o;function a(h){s=h.type,o=h.bytesPerElement}function c(h,m){n.drawElements(i,m,s,h*o),t.update(m,i,1)}function l(h,m,x){x!==0&&(n.drawElementsInstanced(i,m,s,h*o,x),t.update(m,i,x))}function u(h,m,x){if(x===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<x;p++)this.render(h[p]/o,m[p]);else{g.multiDrawElementsWEBGL(i,m,0,s,h,0,x);let p=0;for(let f=0;f<x;f++)p+=m[f];t.update(p,i,1)}}function d(h,m,x,g){if(x===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<h.length;f++)l(h[f]/o,m[f],g[f]);else{p.multiDrawElementsInstancedWEBGL(i,m,0,s,h,0,g,0,x);let f=0;for(let w=0;w<x;w++)f+=m[w];for(let w=0;w<g.length;w++)t.update(f,i,g[w])}}this.setMode=r,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=d}function Bg(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(s/3);break;case n.LINES:t.lines+=a*(s/2);break;case n.LINE_STRIP:t.lines+=a*(s-1);break;case n.LINE_LOOP:t.lines+=a*s;break;case n.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function zg(n,e,t){let i=new WeakMap,r=new st;function s(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(a);if(h===void 0||h.count!==d){let S=function(){T.dispose(),i.delete(a),a.removeEventListener("dispose",S)};h!==void 0&&h.texture.dispose();let m=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],w=a.morphAttributes.color||[],M=0;m===!0&&(M=1),x===!0&&(M=2),g===!0&&(M=3);let E=a.attributes.position.count*M,N=1;E>e.maxTextureSize&&(N=Math.ceil(E/e.maxTextureSize),E=e.maxTextureSize);let A=new Float32Array(E*N*4*d),T=new mi(A,E,N,d);T.type=Jn,T.needsUpdate=!0;let P=M*4;for(let y=0;y<d;y++){let L=p[y],W=f[y],D=w[y],G=E*N*4*y;for(let ee=0;ee<L.count;ee++){let U=ee*P;m===!0&&(r.fromBufferAttribute(L,ee),A[G+U+0]=r.x,A[G+U+1]=r.y,A[G+U+2]=r.z,A[G+U+3]=0),x===!0&&(r.fromBufferAttribute(W,ee),A[G+U+4]=r.x,A[G+U+5]=r.y,A[G+U+6]=r.z,A[G+U+7]=0),g===!0&&(r.fromBufferAttribute(D,ee),A[G+U+8]=r.x,A[G+U+9]=r.y,A[G+U+10]=r.z,A[G+U+11]=D.itemSize===4?r.w:1)}}h={count:d,texture:T,size:new Ue(E,N)},i.set(a,h),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let m=0;for(let g=0;g<l.length;g++)m+=l[g];let x=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(n,"morphTargetBaseInfluence",x),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:s}}function kg(n,e,t,i){let r=new WeakMap;function s(c){let l=i.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==l&&(e.update(d),r.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),r.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){let h=c.skeleton;r.get(h)!==l&&(h.update(),r.set(h,l))}return d}function o(){r=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:o}}var Us=class extends Kt{constructor(e,t,i,r,s,o,a,c,l,u){if(u=u!==void 0?u:Qi,u!==Qi&&u!==Pr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&u===Qi&&(i=rr),i===void 0&&u===Pr&&(i=Vr),super(null,r,s,o,a,c,u,i,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:vt,this.minFilter=c!==void 0?c:vt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},vu=new Kt,yu=new Us(1,1);yu.compareFunction=fu;var _u=new mi,Mu=new na,Su=new Ds,Nc=[],Uc=[],Fc=new Float32Array(16),Oc=new Float32Array(9),Bc=new Float32Array(4);function hr(n,e,t){let i=n[0];if(i<=0||i>0)return n;let r=e*t,s=Nc[r];if(s===void 0&&(s=new Float32Array(r),Nc[r]=s),e!==0){i.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(s,a)}return s}function Rt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function It(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Qs(n,e){let t=Uc[e];t===void 0&&(t=new Int32Array(e),Uc[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Vg(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Hg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2fv(this.addr,e),It(t,e)}}function Gg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Rt(t,e))return;n.uniform3fv(this.addr,e),It(t,e)}}function Wg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4fv(this.addr,e),It(t,e)}}function Xg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),It(t,e)}else{if(Rt(t,i))return;Bc.set(i),n.uniformMatrix2fv(this.addr,!1,Bc),It(t,i)}}function qg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),It(t,e)}else{if(Rt(t,i))return;Oc.set(i),n.uniformMatrix3fv(this.addr,!1,Oc),It(t,i)}}function Yg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),It(t,e)}else{if(Rt(t,i))return;Fc.set(i),n.uniformMatrix4fv(this.addr,!1,Fc),It(t,i)}}function $g(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Zg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2iv(this.addr,e),It(t,e)}}function Kg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3iv(this.addr,e),It(t,e)}}function jg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4iv(this.addr,e),It(t,e)}}function Jg(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Qg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2uiv(this.addr,e),It(t,e)}}function e0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3uiv(this.addr,e),It(t,e)}}function t0(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4uiv(this.addr,e),It(t,e)}}function n0(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s=this.type===n.SAMPLER_2D_SHADOW?yu:vu;t.setTexture2D(e||s,r)}function i0(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||Mu,r)}function r0(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTextureCube(e||Su,r)}function s0(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||_u,r)}function o0(n){switch(n){case 5126:return Vg;case 35664:return Hg;case 35665:return Gg;case 35666:return Wg;case 35674:return Xg;case 35675:return qg;case 35676:return Yg;case 5124:case 35670:return $g;case 35667:case 35671:return Zg;case 35668:case 35672:return Kg;case 35669:case 35673:return jg;case 5125:return Jg;case 36294:return Qg;case 36295:return e0;case 36296:return t0;case 35678:case 36198:case 36298:case 36306:case 35682:return n0;case 35679:case 36299:case 36307:return i0;case 35680:case 36300:case 36308:case 36293:return r0;case 36289:case 36303:case 36311:case 36292:return s0}}function a0(n,e){n.uniform1fv(this.addr,e)}function l0(n,e){let t=hr(e,this.size,2);n.uniform2fv(this.addr,t)}function c0(n,e){let t=hr(e,this.size,3);n.uniform3fv(this.addr,t)}function u0(n,e){let t=hr(e,this.size,4);n.uniform4fv(this.addr,t)}function h0(n,e){let t=hr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function d0(n,e){let t=hr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function f0(n,e){let t=hr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function p0(n,e){n.uniform1iv(this.addr,e)}function m0(n,e){n.uniform2iv(this.addr,e)}function g0(n,e){n.uniform3iv(this.addr,e)}function x0(n,e){n.uniform4iv(this.addr,e)}function v0(n,e){n.uniform1uiv(this.addr,e)}function y0(n,e){n.uniform2uiv(this.addr,e)}function _0(n,e){n.uniform3uiv(this.addr,e)}function M0(n,e){n.uniform4uiv(this.addr,e)}function S0(n,e,t){let i=this.cache,r=e.length,s=Qs(t,r);Rt(i,s)||(n.uniform1iv(this.addr,s),It(i,s));for(let o=0;o!==r;++o)t.setTexture2D(e[o]||vu,s[o])}function b0(n,e,t){let i=this.cache,r=e.length,s=Qs(t,r);Rt(i,s)||(n.uniform1iv(this.addr,s),It(i,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||Mu,s[o])}function w0(n,e,t){let i=this.cache,r=e.length,s=Qs(t,r);Rt(i,s)||(n.uniform1iv(this.addr,s),It(i,s));for(let o=0;o!==r;++o)t.setTextureCube(e[o]||Su,s[o])}function E0(n,e,t){let i=this.cache,r=e.length,s=Qs(t,r);Rt(i,s)||(n.uniform1iv(this.addr,s),It(i,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||_u,s[o])}function T0(n){switch(n){case 5126:return a0;case 35664:return l0;case 35665:return c0;case 35666:return u0;case 35674:return h0;case 35675:return d0;case 35676:return f0;case 5124:case 35670:return p0;case 35667:case 35671:return m0;case 35668:case 35672:return g0;case 35669:case 35673:return x0;case 5125:return v0;case 36294:return y0;case 36295:return _0;case 36296:return M0;case 35678:case 36198:case 36298:case 36306:case 35682:return S0;case 35679:case 36299:case 36307:return b0;case 35680:case 36300:case 36308:case 36293:return w0;case 36289:case 36303:case 36311:case 36292:return E0}}var sa=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=o0(t.type)}},oa=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=T0(t.type)}},aa=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(e,t[a.id],i)}}},Xo=/(\w+)(\])?(\[|\.)?/g;function zc(n,e){n.seq.push(e),n.map[e.id]=e}function A0(n,e,t){let i=n.name,r=i.length;for(Xo.lastIndex=0;;){let s=Xo.exec(i),o=Xo.lastIndex,a=s[1],c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===r){zc(t,l===void 0?new sa(a,n,e):new oa(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new aa(a),zc(t,d)),t=d}}}var tr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){let s=e.getActiveUniform(t,r),o=e.getUniformLocation(t,s.name);A0(s,o,this)}}setValue(e,t,i,r){let s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){let r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,o=t.length;s!==o;++s){let a=t[s],c=i[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,r)}}static seqWithValue(e,t){let i=[];for(let r=0,s=e.length;r!==s;++r){let o=e[r];o.id in t&&i.push(o)}return i}};function kc(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var C0=37297,R0=0;function I0(n,e){let t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}function P0(n){let e=ut.getPrimaries(ut.workingColorSpace),t=ut.getPrimaries(n),i;switch(e===t?i="":e===Ts&&t===Es?i="LinearDisplayP3ToLinearSRGB":e===Es&&t===Ts&&(i="LinearSRGBToLinearDisplayP3"),n){case ii:case Js:return[i,"LinearTransferOETF"];case Jt:case Da:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Vc(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=n.getShaderInfoLog(e).trim();if(i&&r==="")return"";let s=/ERROR: 0:(\d+)/.exec(r);if(s){let o=parseInt(s[1]);return t.toUpperCase()+`

`+r+`

`+I0(n.getShaderSource(e),o)}else return r}function L0(n,e){let t=P0(e);return`vec4 ${n}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function D0(n,e){let t;switch(e){case Dd:t="Linear";break;case Nd:t="Reinhard";break;case Ud:t="OptimizedCineon";break;case Fd:t="ACESFilmic";break;case Bd:t="AgX";break;case zd:t="Neutral";break;case Od:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function N0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ar).join(`
`)}function U0(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function F0(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){let s=n.getActiveAttrib(e,r),o=s.name,a=1;s.type===n.FLOAT_MAT2&&(a=2),s.type===n.FLOAT_MAT3&&(a=3),s.type===n.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Ar(n){return n!==""}function Hc(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Gc(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var O0=/^[ \t]*#include +<([\w\d./]+)>/gm;function la(n){return n.replace(O0,z0)}var B0=new Map;function z0(n,e){let t=Je[e];if(t===void 0){let i=B0.get(e);if(i!==void 0)t=Je[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return la(t)}var k0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wc(n){return n.replace(k0,V0)}function V0(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Xc(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function H0(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===ru?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===sd?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Gn&&(e="SHADOWMAP_TYPE_VSM"),e}function G0(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case nr:case ir:e="ENVMAP_TYPE_CUBE";break;case Zs:e="ENVMAP_TYPE_CUBE_UV";break}return e}function W0(n){let e="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===ir&&(e="ENVMAP_MODE_REFRACTION"),e}function X0(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case La:e="ENVMAP_BLENDING_MULTIPLY";break;case Pd:e="ENVMAP_BLENDING_MIX";break;case Ld:e="ENVMAP_BLENDING_ADD";break}return e}function q0(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Y0(n,e,t,i){let r=n.getContext(),s=t.defines,o=t.vertexShader,a=t.fragmentShader,c=H0(t),l=G0(t),u=W0(t),d=X0(t),h=q0(t),m=N0(t),x=U0(s),g=r.createProgram(),p,f,w=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(Ar).join(`
`),p.length>0&&(p+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(Ar).join(`
`),f.length>0&&(f+=`
`)):(p=[Xc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ar).join(`
`),f=[Xc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Rn?"#define TONE_MAPPING":"",t.toneMapping!==Rn?Je.tonemapping_pars_fragment:"",t.toneMapping!==Rn?D0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Je.colorspace_pars_fragment,L0("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ar).join(`
`)),o=la(o),o=Hc(o,t),o=Gc(o,t),a=la(a),a=Hc(a,t),a=Gc(a,t),o=Wc(o),a=Wc(a),t.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,f=["#define varying in",t.glslVersion===As?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===As?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let M=w+p+o,E=w+f+a,N=kc(r,r.VERTEX_SHADER,M),A=kc(r,r.FRAGMENT_SHADER,E);r.attachShader(g,N),r.attachShader(g,A),t.index0AttributeName!==void 0?r.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(g,0,"position"),r.linkProgram(g);function T(L){if(n.debug.checkShaderErrors){let W=r.getProgramInfoLog(g).trim(),D=r.getShaderInfoLog(N).trim(),G=r.getShaderInfoLog(A).trim(),ee=!0,U=!0;if(r.getProgramParameter(g,r.LINK_STATUS)===!1)if(ee=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,g,N,A);else{let z=Vc(r,N,"vertex"),B=Vc(r,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(g,r.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+W+`
`+z+`
`+B)}else W!==""?console.warn("THREE.WebGLProgram: Program Info Log:",W):(D===""||G==="")&&(U=!1);U&&(L.diagnostics={runnable:ee,programLog:W,vertexShader:{log:D,prefix:p},fragmentShader:{log:G,prefix:f}})}r.deleteShader(N),r.deleteShader(A),P=new tr(r,g),S=F0(r,g)}let P;this.getUniforms=function(){return P===void 0&&T(this),P};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=r.getProgramParameter(g,C0)),y},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=R0++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=N,this.fragmentShader=A,this}var $0=0,ca=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(i),o=this._getShaderCacheForMaterial(e);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new ua(e),t.set(e,i)),i}},ua=class{constructor(e){this.id=$0++,this.code=e,this.usedTimes=0}};function Z0(n,e,t,i,r,s,o){let a=new Nr,c=new ca,l=new Set,u=[],d=r.logarithmicDepthBuffer,h=r.vertexTextures,m=r.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(S){return l.add(S),S===0?"uv":`uv${S}`}function p(S,y,L,W,D){let G=W.fog,ee=D.geometry,U=S.isMeshStandardMaterial?W.environment:null,z=(S.isMeshStandardMaterial?t:e).get(S.envMap||U),B=z&&z.mapping===Zs?z.image.height:null,J=x[S.type];S.precision!==null&&(m=r.getMaxPrecision(S.precision),m!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",m,"instead."));let te=ee.morphAttributes.position||ee.morphAttributes.normal||ee.morphAttributes.color,ie=te!==void 0?te.length:0,xe=0;ee.morphAttributes.position!==void 0&&(xe=1),ee.morphAttributes.normal!==void 0&&(xe=2),ee.morphAttributes.color!==void 0&&(xe=3);let re,F,X,q;if(J){let et=Cn[J];re=et.vertexShader,F=et.fragmentShader}else re=S.vertexShader,F=S.fragmentShader,c.update(S),X=c.getVertexShaderID(S),q=c.getFragmentShaderID(S);let j=n.getRenderTarget(),me=D.isInstancedMesh===!0,Se=D.isBatchedMesh===!0,k=!!S.map,Oe=!!S.matcap,ye=!!z,Pe=!!S.aoMap,Ie=!!S.lightMap,He=!!S.bumpMap,De=!!S.normalMap,Ee=!!S.displacementMap,nt=!!S.emissiveMap,C=!!S.metalnessMap,_=!!S.roughnessMap,Z=S.anisotropy>0,ne=S.clearcoat>0,ae=S.dispersion>0,se=S.iridescence>0,Ae=S.sheen>0,pe=S.transmission>0,ue=Z&&!!S.anisotropyMap,Fe=ne&&!!S.clearcoatMap,he=ne&&!!S.clearcoatNormalMap,be=ne&&!!S.clearcoatRoughnessMap,Be=se&&!!S.iridescenceMap,Te=se&&!!S.iridescenceThicknessMap,fe=Ae&&!!S.sheenColorMap,ke=Ae&&!!S.sheenRoughnessMap,qe=!!S.specularMap,ot=!!S.specularColorMap,Ge=!!S.specularIntensityMap,v=pe&&!!S.transmissionMap,V=pe&&!!S.thicknessMap,O=!!S.gradientMap,oe=!!S.alphaMap,de=S.alphaTest>0,We=!!S.alphaHash,je=!!S.extensions,ht=Rn;S.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(ht=n.toneMapping);let _t={shaderID:J,shaderType:S.type,shaderName:S.name,vertexShader:re,fragmentShader:F,defines:S.defines,customVertexShaderID:X,customFragmentShaderID:q,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:m,batching:Se,instancing:me,instancingColor:me&&D.instanceColor!==null,instancingMorph:me&&D.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:j===null?n.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:ii,alphaToCoverage:!!S.alphaToCoverage,map:k,matcap:Oe,envMap:ye,envMapMode:ye&&z.mapping,envMapCubeUVHeight:B,aoMap:Pe,lightMap:Ie,bumpMap:He,normalMap:De,displacementMap:h&&Ee,emissiveMap:nt,normalMapObjectSpace:De&&S.normalMapType===Qd,normalMapTangentSpace:De&&S.normalMapType===du,metalnessMap:C,roughnessMap:_,anisotropy:Z,anisotropyMap:ue,clearcoat:ne,clearcoatMap:Fe,clearcoatNormalMap:he,clearcoatRoughnessMap:be,dispersion:ae,iridescence:se,iridescenceMap:Be,iridescenceThicknessMap:Te,sheen:Ae,sheenColorMap:fe,sheenRoughnessMap:ke,specularMap:qe,specularColorMap:ot,specularIntensityMap:Ge,transmission:pe,transmissionMap:v,thicknessMap:V,gradientMap:O,opaque:S.transparent===!1&&S.blending===Ji&&S.alphaToCoverage===!1,alphaMap:oe,alphaTest:de,alphaHash:We,combine:S.combine,mapUv:k&&g(S.map.channel),aoMapUv:Pe&&g(S.aoMap.channel),lightMapUv:Ie&&g(S.lightMap.channel),bumpMapUv:He&&g(S.bumpMap.channel),normalMapUv:De&&g(S.normalMap.channel),displacementMapUv:Ee&&g(S.displacementMap.channel),emissiveMapUv:nt&&g(S.emissiveMap.channel),metalnessMapUv:C&&g(S.metalnessMap.channel),roughnessMapUv:_&&g(S.roughnessMap.channel),anisotropyMapUv:ue&&g(S.anisotropyMap.channel),clearcoatMapUv:Fe&&g(S.clearcoatMap.channel),clearcoatNormalMapUv:he&&g(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&g(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Be&&g(S.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&g(S.iridescenceThicknessMap.channel),sheenColorMapUv:fe&&g(S.sheenColorMap.channel),sheenRoughnessMapUv:ke&&g(S.sheenRoughnessMap.channel),specularMapUv:qe&&g(S.specularMap.channel),specularColorMapUv:ot&&g(S.specularColorMap.channel),specularIntensityMapUv:Ge&&g(S.specularIntensityMap.channel),transmissionMapUv:v&&g(S.transmissionMap.channel),thicknessMapUv:V&&g(S.thicknessMap.channel),alphaMapUv:oe&&g(S.alphaMap.channel),vertexTangents:!!ee.attributes.tangent&&(De||Z),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!ee.attributes.color&&ee.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!ee.attributes.uv&&(k||oe),fog:!!G,useFog:S.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:D.isSkinnedMesh===!0,morphTargets:ee.morphAttributes.position!==void 0,morphNormals:ee.morphAttributes.normal!==void 0,morphColors:ee.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:xe,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:n.shadowMap.enabled&&L.length>0,shadowMapType:n.shadowMap.type,toneMapping:ht,useLegacyLights:n._useLegacyLights,decodeVideoTexture:k&&S.map.isVideoTexture===!0&&ut.getTransfer(S.map.colorSpace)===pt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===_n,flipSided:S.side===tn,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:je&&S.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:je&&S.extensions.multiDraw===!0&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return _t.vertexUv1s=l.has(1),_t.vertexUv2s=l.has(2),_t.vertexUv3s=l.has(3),l.clear(),_t}function f(S){let y=[];if(S.shaderID?y.push(S.shaderID):(y.push(S.customVertexShaderID),y.push(S.customFragmentShaderID)),S.defines!==void 0)for(let L in S.defines)y.push(L),y.push(S.defines[L]);return S.isRawShaderMaterial===!1&&(w(y,S),M(y,S),y.push(n.outputColorSpace)),y.push(S.customProgramCacheKey),y.join()}function w(S,y){S.push(y.precision),S.push(y.outputColorSpace),S.push(y.envMapMode),S.push(y.envMapCubeUVHeight),S.push(y.mapUv),S.push(y.alphaMapUv),S.push(y.lightMapUv),S.push(y.aoMapUv),S.push(y.bumpMapUv),S.push(y.normalMapUv),S.push(y.displacementMapUv),S.push(y.emissiveMapUv),S.push(y.metalnessMapUv),S.push(y.roughnessMapUv),S.push(y.anisotropyMapUv),S.push(y.clearcoatMapUv),S.push(y.clearcoatNormalMapUv),S.push(y.clearcoatRoughnessMapUv),S.push(y.iridescenceMapUv),S.push(y.iridescenceThicknessMapUv),S.push(y.sheenColorMapUv),S.push(y.sheenRoughnessMapUv),S.push(y.specularMapUv),S.push(y.specularColorMapUv),S.push(y.specularIntensityMapUv),S.push(y.transmissionMapUv),S.push(y.thicknessMapUv),S.push(y.combine),S.push(y.fogExp2),S.push(y.sizeAttenuation),S.push(y.morphTargetsCount),S.push(y.morphAttributeCount),S.push(y.numDirLights),S.push(y.numPointLights),S.push(y.numSpotLights),S.push(y.numSpotLightMaps),S.push(y.numHemiLights),S.push(y.numRectAreaLights),S.push(y.numDirLightShadows),S.push(y.numPointLightShadows),S.push(y.numSpotLightShadows),S.push(y.numSpotLightShadowsWithMaps),S.push(y.numLightProbes),S.push(y.shadowMapType),S.push(y.toneMapping),S.push(y.numClippingPlanes),S.push(y.numClipIntersection),S.push(y.depthPacking)}function M(S,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),S.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.skinning&&a.enable(4),y.morphTargets&&a.enable(5),y.morphNormals&&a.enable(6),y.morphColors&&a.enable(7),y.premultipliedAlpha&&a.enable(8),y.shadowMapEnabled&&a.enable(9),y.useLegacyLights&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.alphaToCoverage&&a.enable(20),S.push(a.mask)}function E(S){let y=x[S.type],L;if(y){let W=Cn[y];L=kf.clone(W.uniforms)}else L=S.uniforms;return L}function N(S,y){let L;for(let W=0,D=u.length;W<D;W++){let G=u[W];if(G.cacheKey===y){L=G,++L.usedTimes;break}}return L===void 0&&(L=new Y0(n,y,S,s),u.push(L)),L}function A(S){if(--S.usedTimes===0){let y=u.indexOf(S);u[y]=u[u.length-1],u.pop(),S.destroy()}}function T(S){c.remove(S)}function P(){c.dispose()}return{getParameters:p,getProgramCacheKey:f,getUniforms:E,acquireProgram:N,releaseProgram:A,releaseShaderCache:T,programs:u,dispose:P}}function K0(){let n=new WeakMap;function e(s){let o=n.get(s);return o===void 0&&(o={},n.set(s,o)),o}function t(s){n.delete(s)}function i(s,o,a){n.get(s)[o]=a}function r(){n=new WeakMap}return{get:e,remove:t,update:i,dispose:r}}function j0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function qc(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Yc(){let n=[],e=0,t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function o(d,h,m,x,g,p){let f=n[e];return f===void 0?(f={id:d.id,object:d,geometry:h,material:m,groupOrder:x,renderOrder:d.renderOrder,z:g,group:p},n[e]=f):(f.id=d.id,f.object=d,f.geometry=h,f.material=m,f.groupOrder=x,f.renderOrder=d.renderOrder,f.z=g,f.group=p),e++,f}function a(d,h,m,x,g,p){let f=o(d,h,m,x,g,p);m.transmission>0?i.push(f):m.transparent===!0?r.push(f):t.push(f)}function c(d,h,m,x,g,p){let f=o(d,h,m,x,g,p);m.transmission>0?i.unshift(f):m.transparent===!0?r.unshift(f):t.unshift(f)}function l(d,h){t.length>1&&t.sort(d||j0),i.length>1&&i.sort(h||qc),r.length>1&&r.sort(h||qc)}function u(){for(let d=e,h=n.length;d<h;d++){let m=n[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:a,unshift:c,finish:u,sort:l}}function J0(){let n=new WeakMap;function e(i,r){let s=n.get(i),o;return s===void 0?(o=new Yc,n.set(i,[o])):r>=s.length?(o=new Yc,s.push(o)):o=s[r],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function Q0(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new R,color:new Ze};break;case"SpotLight":t={position:new R,direction:new R,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new R,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new R,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new R,halfWidth:new R,halfHeight:new R};break}return n[e.id]=t,t}}}function e1(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ue};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ue};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ue,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var t1=0;function n1(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function i1(n){let e=new Q0,t=e1(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new R);let r=new R,s=new Ke,o=new Ke;function a(l,u){let d=0,h=0,m=0;for(let L=0;L<9;L++)i.probe[L].set(0,0,0);let x=0,g=0,p=0,f=0,w=0,M=0,E=0,N=0,A=0,T=0,P=0;l.sort(n1);let S=u===!0?Math.PI:1;for(let L=0,W=l.length;L<W;L++){let D=l[L],G=D.color,ee=D.intensity,U=D.distance,z=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)d+=G.r*ee*S,h+=G.g*ee*S,m+=G.b*ee*S;else if(D.isLightProbe){for(let B=0;B<9;B++)i.probe[B].addScaledVector(D.sh.coefficients[B],ee);P++}else if(D.isDirectionalLight){let B=e.get(D);if(B.color.copy(D.color).multiplyScalar(D.intensity*S),D.castShadow){let J=D.shadow,te=t.get(D);te.shadowBias=J.bias,te.shadowNormalBias=J.normalBias,te.shadowRadius=J.radius,te.shadowMapSize=J.mapSize,i.directionalShadow[x]=te,i.directionalShadowMap[x]=z,i.directionalShadowMatrix[x]=D.shadow.matrix,M++}i.directional[x]=B,x++}else if(D.isSpotLight){let B=e.get(D);B.position.setFromMatrixPosition(D.matrixWorld),B.color.copy(G).multiplyScalar(ee*S),B.distance=U,B.coneCos=Math.cos(D.angle),B.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),B.decay=D.decay,i.spot[p]=B;let J=D.shadow;if(D.map&&(i.spotLightMap[A]=D.map,A++,J.updateMatrices(D),D.castShadow&&T++),i.spotLightMatrix[p]=J.matrix,D.castShadow){let te=t.get(D);te.shadowBias=J.bias,te.shadowNormalBias=J.normalBias,te.shadowRadius=J.radius,te.shadowMapSize=J.mapSize,i.spotShadow[p]=te,i.spotShadowMap[p]=z,N++}p++}else if(D.isRectAreaLight){let B=e.get(D);B.color.copy(G).multiplyScalar(ee),B.halfWidth.set(D.width*.5,0,0),B.halfHeight.set(0,D.height*.5,0),i.rectArea[f]=B,f++}else if(D.isPointLight){let B=e.get(D);if(B.color.copy(D.color).multiplyScalar(D.intensity*S),B.distance=D.distance,B.decay=D.decay,D.castShadow){let J=D.shadow,te=t.get(D);te.shadowBias=J.bias,te.shadowNormalBias=J.normalBias,te.shadowRadius=J.radius,te.shadowMapSize=J.mapSize,te.shadowCameraNear=J.camera.near,te.shadowCameraFar=J.camera.far,i.pointShadow[g]=te,i.pointShadowMap[g]=z,i.pointShadowMatrix[g]=D.shadow.matrix,E++}i.point[g]=B,g++}else if(D.isHemisphereLight){let B=e.get(D);B.skyColor.copy(D.color).multiplyScalar(ee*S),B.groundColor.copy(D.groundColor).multiplyScalar(ee*S),i.hemi[w]=B,w++}}f>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ve.LTC_FLOAT_1,i.rectAreaLTC2=ve.LTC_FLOAT_2):(i.rectAreaLTC1=ve.LTC_HALF_1,i.rectAreaLTC2=ve.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=m;let y=i.hash;(y.directionalLength!==x||y.pointLength!==g||y.spotLength!==p||y.rectAreaLength!==f||y.hemiLength!==w||y.numDirectionalShadows!==M||y.numPointShadows!==E||y.numSpotShadows!==N||y.numSpotMaps!==A||y.numLightProbes!==P)&&(i.directional.length=x,i.spot.length=p,i.rectArea.length=f,i.point.length=g,i.hemi.length=w,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.pointShadow.length=E,i.pointShadowMap.length=E,i.spotShadow.length=N,i.spotShadowMap.length=N,i.directionalShadowMatrix.length=M,i.pointShadowMatrix.length=E,i.spotLightMatrix.length=N+A-T,i.spotLightMap.length=A,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=P,y.directionalLength=x,y.pointLength=g,y.spotLength=p,y.rectAreaLength=f,y.hemiLength=w,y.numDirectionalShadows=M,y.numPointShadows=E,y.numSpotShadows=N,y.numSpotMaps=A,y.numLightProbes=P,i.version=t1++)}function c(l,u){let d=0,h=0,m=0,x=0,g=0,p=u.matrixWorldInverse;for(let f=0,w=l.length;f<w;f++){let M=l[f];if(M.isDirectionalLight){let E=i.directional[d];E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),d++}else if(M.isSpotLight){let E=i.spot[m];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),m++}else if(M.isRectAreaLight){let E=i.rectArea[x];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),o.identity(),s.copy(M.matrixWorld),s.premultiply(p),o.extractRotation(s),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),x++}else if(M.isPointLight){let E=i.point[h];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),h++}else if(M.isHemisphereLight){let E=i.hemi[g];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(p),g++}}}return{setup:a,setupView:c,state:i}}function $c(n){let e=new i1(n),t=[],i=[];function r(u){l.camera=u,t.length=0,i.length=0}function s(u){t.push(u)}function o(u){i.push(u)}function a(u){e.setup(t,u)}function c(u){e.setupView(t,u)}let l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:o}}function r1(n){let e=new WeakMap;function t(r,s=0){let o=e.get(r),a;return o===void 0?(a=new $c(n),e.set(r,[a])):s>=o.length?(a=new $c(n),o.push(a)):a=o[s],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var ha=class extends ei{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=jd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},da=class extends ei{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},s1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,o1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function a1(n,e,t){let i=new Fr,r=new Ue,s=new Ue,o=new st,a=new ha({depthPacking:Jd}),c=new da,l={},u=t.maxTextureSize,d={[In]:tn,[tn]:In,[_n]:_n},h=new hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ue},radius:{value:4}},vertexShader:s1,fragmentShader:o1}),m=h.clone();m.defines.HORIZONTAL_PASS=1;let x=new Ot;x.setAttribute("position",new Ut(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Nt(x,h),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ru;let f=this.type;this.render=function(A,T,P){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;let S=n.getRenderTarget(),y=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),W=n.state;W.setBlending(Qn),W.buffers.color.setClear(1,1,1,1),W.buffers.depth.setTest(!0),W.setScissorTest(!1);let D=f!==Gn&&this.type===Gn,G=f===Gn&&this.type!==Gn;for(let ee=0,U=A.length;ee<U;ee++){let z=A[ee],B=z.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",z,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;r.copy(B.mapSize);let J=B.getFrameExtents();if(r.multiply(J),s.copy(B.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/J.x),r.x=s.x*J.x,B.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/J.y),r.y=s.y*J.y,B.mapSize.y=s.y)),B.map===null||D===!0||G===!0){let ie=this.type!==Gn?{minFilter:vt,magFilter:vt}:{};B.map!==null&&B.map.dispose(),B.map=new Xn(r.x,r.y,ie),B.map.texture.name=z.name+".shadowMap",B.camera.updateProjectionMatrix()}n.setRenderTarget(B.map),n.clear();let te=B.getViewportCount();for(let ie=0;ie<te;ie++){let xe=B.getViewport(ie);o.set(s.x*xe.x,s.y*xe.y,s.x*xe.z,s.y*xe.w),W.viewport(o),B.updateMatrices(z,ie),i=B.getFrustum(),E(T,P,B.camera,z,this.type)}B.isPointLightShadow!==!0&&this.type===Gn&&w(B,P),B.needsUpdate=!1}f=this.type,p.needsUpdate=!1,n.setRenderTarget(S,y,L)};function w(A,T){let P=e.update(g);h.defines.VSM_SAMPLES!==A.blurSamples&&(h.defines.VSM_SAMPLES=A.blurSamples,m.defines.VSM_SAMPLES=A.blurSamples,h.needsUpdate=!0,m.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Xn(r.x,r.y)),h.uniforms.shadow_pass.value=A.map.texture,h.uniforms.resolution.value=A.mapSize,h.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(T,null,P,h,g,null),m.uniforms.shadow_pass.value=A.mapPass.texture,m.uniforms.resolution.value=A.mapSize,m.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(T,null,P,m,g,null)}function M(A,T,P,S){let y=null,L=P.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(L!==void 0)y=L;else if(y=P.isPointLight===!0?c:a,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let W=y.uuid,D=T.uuid,G=l[W];G===void 0&&(G={},l[W]=G);let ee=G[D];ee===void 0&&(ee=y.clone(),G[D]=ee,T.addEventListener("dispose",N)),y=ee}if(y.visible=T.visible,y.wireframe=T.wireframe,S===Gn?y.side=T.shadowSide!==null?T.shadowSide:T.side:y.side=T.shadowSide!==null?T.shadowSide:d[T.side],y.alphaMap=T.alphaMap,y.alphaTest=T.alphaTest,y.map=T.map,y.clipShadows=T.clipShadows,y.clippingPlanes=T.clippingPlanes,y.clipIntersection=T.clipIntersection,y.displacementMap=T.displacementMap,y.displacementScale=T.displacementScale,y.displacementBias=T.displacementBias,y.wireframeLinewidth=T.wireframeLinewidth,y.linewidth=T.linewidth,P.isPointLight===!0&&y.isMeshDistanceMaterial===!0){let W=n.properties.get(y);W.light=P}return y}function E(A,T,P,S,y){if(A.visible===!1)return;if(A.layers.test(T.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&y===Gn)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,A.matrixWorld);let D=e.update(A),G=A.material;if(Array.isArray(G)){let ee=D.groups;for(let U=0,z=ee.length;U<z;U++){let B=ee[U],J=G[B.materialIndex];if(J&&J.visible){let te=M(A,J,S,y);A.onBeforeShadow(n,A,T,P,D,te,B),n.renderBufferDirect(P,null,D,te,A,B),A.onAfterShadow(n,A,T,P,D,te,B)}}}else if(G.visible){let ee=M(A,G,S,y);A.onBeforeShadow(n,A,T,P,D,ee,null),n.renderBufferDirect(P,null,D,ee,A,null),A.onAfterShadow(n,A,T,P,D,ee,null)}}let W=A.children;for(let D=0,G=W.length;D<G;D++)E(W[D],T,P,S,y)}function N(A){A.target.removeEventListener("dispose",N);for(let P in l){let S=l[P],y=A.target.uuid;y in S&&(S[y].dispose(),delete S[y])}}}function l1(n){function e(){let v=!1,V=new st,O=null,oe=new st(0,0,0,0);return{setMask:function(de){O!==de&&!v&&(n.colorMask(de,de,de,de),O=de)},setLocked:function(de){v=de},setClear:function(de,We,je,ht,_t){_t===!0&&(de*=ht,We*=ht,je*=ht),V.set(de,We,je,ht),oe.equals(V)===!1&&(n.clearColor(de,We,je,ht),oe.copy(V))},reset:function(){v=!1,O=null,oe.set(-1,0,0,0)}}}function t(){let v=!1,V=null,O=null,oe=null;return{setTest:function(de){de?q(n.DEPTH_TEST):j(n.DEPTH_TEST)},setMask:function(de){V!==de&&!v&&(n.depthMask(de),V=de)},setFunc:function(de){if(O!==de){switch(de){case wd:n.depthFunc(n.NEVER);break;case Ed:n.depthFunc(n.ALWAYS);break;case Td:n.depthFunc(n.LESS);break;case Ms:n.depthFunc(n.LEQUAL);break;case Ad:n.depthFunc(n.EQUAL);break;case Cd:n.depthFunc(n.GEQUAL);break;case Rd:n.depthFunc(n.GREATER);break;case Id:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}O=de}},setLocked:function(de){v=de},setClear:function(de){oe!==de&&(n.clearDepth(de),oe=de)},reset:function(){v=!1,V=null,O=null,oe=null}}}function i(){let v=!1,V=null,O=null,oe=null,de=null,We=null,je=null,ht=null,_t=null;return{setTest:function(et){v||(et?q(n.STENCIL_TEST):j(n.STENCIL_TEST))},setMask:function(et){V!==et&&!v&&(n.stencilMask(et),V=et)},setFunc:function(et,Mt,ct){(O!==et||oe!==Mt||de!==ct)&&(n.stencilFunc(et,Mt,ct),O=et,oe=Mt,de=ct)},setOp:function(et,Mt,ct){(We!==et||je!==Mt||ht!==ct)&&(n.stencilOp(et,Mt,ct),We=et,je=Mt,ht=ct)},setLocked:function(et){v=et},setClear:function(et){_t!==et&&(n.clearStencil(et),_t=et)},reset:function(){v=!1,V=null,O=null,oe=null,de=null,We=null,je=null,ht=null,_t=null}}}let r=new e,s=new t,o=new i,a=new WeakMap,c=new WeakMap,l={},u={},d=new WeakMap,h=[],m=null,x=!1,g=null,p=null,f=null,w=null,M=null,E=null,N=null,A=new Ze(0,0,0),T=0,P=!1,S=null,y=null,L=null,W=null,D=null,G=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ee=!1,U=0,z=n.getParameter(n.VERSION);z.indexOf("WebGL")!==-1?(U=parseFloat(/^WebGL (\d)/.exec(z)[1]),ee=U>=1):z.indexOf("OpenGL ES")!==-1&&(U=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),ee=U>=2);let B=null,J={},te=n.getParameter(n.SCISSOR_BOX),ie=n.getParameter(n.VIEWPORT),xe=new st().fromArray(te),re=new st().fromArray(ie);function F(v,V,O,oe){let de=new Uint8Array(4),We=n.createTexture();n.bindTexture(v,We),n.texParameteri(v,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(v,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let je=0;je<O;je++)v===n.TEXTURE_3D||v===n.TEXTURE_2D_ARRAY?n.texImage3D(V,0,n.RGBA,1,1,oe,0,n.RGBA,n.UNSIGNED_BYTE,de):n.texImage2D(V+je,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,de);return We}let X={};X[n.TEXTURE_2D]=F(n.TEXTURE_2D,n.TEXTURE_2D,1),X[n.TEXTURE_CUBE_MAP]=F(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[n.TEXTURE_2D_ARRAY]=F(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),X[n.TEXTURE_3D]=F(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),s.setClear(1),o.setClear(0),q(n.DEPTH_TEST),s.setFunc(Ms),He(!1),De(Al),q(n.CULL_FACE),Pe(Qn);function q(v){l[v]!==!0&&(n.enable(v),l[v]=!0)}function j(v){l[v]!==!1&&(n.disable(v),l[v]=!1)}function me(v,V){return u[v]!==V?(n.bindFramebuffer(v,V),u[v]=V,v===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=V),v===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=V),!0):!1}function Se(v,V){let O=h,oe=!1;if(v){O=d.get(V),O===void 0&&(O=[],d.set(V,O));let de=v.textures;if(O.length!==de.length||O[0]!==n.COLOR_ATTACHMENT0){for(let We=0,je=de.length;We<je;We++)O[We]=n.COLOR_ATTACHMENT0+We;O.length=de.length,oe=!0}}else O[0]!==n.BACK&&(O[0]=n.BACK,oe=!0);oe&&n.drawBuffers(O)}function k(v){return m!==v?(n.useProgram(v),m=v,!0):!1}let Oe={[fi]:n.FUNC_ADD,[ad]:n.FUNC_SUBTRACT,[ld]:n.FUNC_REVERSE_SUBTRACT};Oe[cd]=n.MIN,Oe[ud]=n.MAX;let ye={[hd]:n.ZERO,[dd]:n.ONE,[fd]:n.SRC_COLOR,[Zo]:n.SRC_ALPHA,[yd]:n.SRC_ALPHA_SATURATE,[xd]:n.DST_COLOR,[md]:n.DST_ALPHA,[pd]:n.ONE_MINUS_SRC_COLOR,[Ko]:n.ONE_MINUS_SRC_ALPHA,[vd]:n.ONE_MINUS_DST_COLOR,[gd]:n.ONE_MINUS_DST_ALPHA,[_d]:n.CONSTANT_COLOR,[Md]:n.ONE_MINUS_CONSTANT_COLOR,[Sd]:n.CONSTANT_ALPHA,[bd]:n.ONE_MINUS_CONSTANT_ALPHA};function Pe(v,V,O,oe,de,We,je,ht,_t,et){if(v===Qn){x===!0&&(j(n.BLEND),x=!1);return}if(x===!1&&(q(n.BLEND),x=!0),v!==od){if(v!==g||et!==P){if((p!==fi||M!==fi)&&(n.blendEquation(n.FUNC_ADD),p=fi,M=fi),et)switch(v){case Ji:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Cl:n.blendFunc(n.ONE,n.ONE);break;case Rl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Il:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",v);break}else switch(v){case Ji:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Cl:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Rl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Il:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",v);break}f=null,w=null,E=null,N=null,A.set(0,0,0),T=0,g=v,P=et}return}de=de||V,We=We||O,je=je||oe,(V!==p||de!==M)&&(n.blendEquationSeparate(Oe[V],Oe[de]),p=V,M=de),(O!==f||oe!==w||We!==E||je!==N)&&(n.blendFuncSeparate(ye[O],ye[oe],ye[We],ye[je]),f=O,w=oe,E=We,N=je),(ht.equals(A)===!1||_t!==T)&&(n.blendColor(ht.r,ht.g,ht.b,_t),A.copy(ht),T=_t),g=v,P=!1}function Ie(v,V){v.side===_n?j(n.CULL_FACE):q(n.CULL_FACE);let O=v.side===tn;V&&(O=!O),He(O),v.blending===Ji&&v.transparent===!1?Pe(Qn):Pe(v.blending,v.blendEquation,v.blendSrc,v.blendDst,v.blendEquationAlpha,v.blendSrcAlpha,v.blendDstAlpha,v.blendColor,v.blendAlpha,v.premultipliedAlpha),s.setFunc(v.depthFunc),s.setTest(v.depthTest),s.setMask(v.depthWrite),r.setMask(v.colorWrite);let oe=v.stencilWrite;o.setTest(oe),oe&&(o.setMask(v.stencilWriteMask),o.setFunc(v.stencilFunc,v.stencilRef,v.stencilFuncMask),o.setOp(v.stencilFail,v.stencilZFail,v.stencilZPass)),nt(v.polygonOffset,v.polygonOffsetFactor,v.polygonOffsetUnits),v.alphaToCoverage===!0?q(n.SAMPLE_ALPHA_TO_COVERAGE):j(n.SAMPLE_ALPHA_TO_COVERAGE)}function He(v){S!==v&&(v?n.frontFace(n.CW):n.frontFace(n.CCW),S=v)}function De(v){v!==id?(q(n.CULL_FACE),v!==y&&(v===Al?n.cullFace(n.BACK):v===rd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):j(n.CULL_FACE),y=v}function Ee(v){v!==L&&(ee&&n.lineWidth(v),L=v)}function nt(v,V,O){v?(q(n.POLYGON_OFFSET_FILL),(W!==V||D!==O)&&(n.polygonOffset(V,O),W=V,D=O)):j(n.POLYGON_OFFSET_FILL)}function C(v){v?q(n.SCISSOR_TEST):j(n.SCISSOR_TEST)}function _(v){v===void 0&&(v=n.TEXTURE0+G-1),B!==v&&(n.activeTexture(v),B=v)}function Z(v,V,O){O===void 0&&(B===null?O=n.TEXTURE0+G-1:O=B);let oe=J[O];oe===void 0&&(oe={type:void 0,texture:void 0},J[O]=oe),(oe.type!==v||oe.texture!==V)&&(B!==O&&(n.activeTexture(O),B=O),n.bindTexture(v,V||X[v]),oe.type=v,oe.texture=V)}function ne(){let v=J[B];v!==void 0&&v.type!==void 0&&(n.bindTexture(v.type,null),v.type=void 0,v.texture=void 0)}function ae(){try{n.compressedTexImage2D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function se(){try{n.compressedTexImage3D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Ae(){try{n.texSubImage2D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function pe(){try{n.texSubImage3D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function ue(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Fe(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function he(){try{n.texStorage2D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function be(){try{n.texStorage3D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Be(){try{n.texImage2D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Te(){try{n.texImage3D.apply(n,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function fe(v){xe.equals(v)===!1&&(n.scissor(v.x,v.y,v.z,v.w),xe.copy(v))}function ke(v){re.equals(v)===!1&&(n.viewport(v.x,v.y,v.z,v.w),re.copy(v))}function qe(v,V){let O=c.get(V);O===void 0&&(O=new WeakMap,c.set(V,O));let oe=O.get(v);oe===void 0&&(oe=n.getUniformBlockIndex(V,v.name),O.set(v,oe))}function ot(v,V){let oe=c.get(V).get(v);a.get(V)!==oe&&(n.uniformBlockBinding(V,oe,v.__bindingPointIndex),a.set(V,oe))}function Ge(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),l={},B=null,J={},u={},d=new WeakMap,h=[],m=null,x=!1,g=null,p=null,f=null,w=null,M=null,E=null,N=null,A=new Ze(0,0,0),T=0,P=!1,S=null,y=null,L=null,W=null,D=null,xe.set(0,0,n.canvas.width,n.canvas.height),re.set(0,0,n.canvas.width,n.canvas.height),r.reset(),s.reset(),o.reset()}return{buffers:{color:r,depth:s,stencil:o},enable:q,disable:j,bindFramebuffer:me,drawBuffers:Se,useProgram:k,setBlending:Pe,setMaterial:Ie,setFlipSided:He,setCullFace:De,setLineWidth:Ee,setPolygonOffset:nt,setScissorTest:C,activeTexture:_,bindTexture:Z,unbindTexture:ne,compressedTexImage2D:ae,compressedTexImage3D:se,texImage2D:Be,texImage3D:Te,updateUBOMapping:qe,uniformBlockBinding:ot,texStorage2D:he,texStorage3D:be,texSubImage2D:Ae,texSubImage3D:pe,compressedTexSubImage2D:ue,compressedTexSubImage3D:Fe,scissor:fe,viewport:ke,reset:Ge}}function c1(n,e,t,i,r,s,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ue,u=new WeakMap,d,h=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(C,_){return m?new OffscreenCanvas(C,_):Dr("canvas")}function g(C,_,Z){let ne=1,ae=nt(C);if((ae.width>Z||ae.height>Z)&&(ne=Z/Math.max(ae.width,ae.height)),ne<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let se=Math.floor(ne*ae.width),Ae=Math.floor(ne*ae.height);d===void 0&&(d=x(se,Ae));let pe=_?x(se,Ae):d;return pe.width=se,pe.height=Ae,pe.getContext("2d").drawImage(C,0,0,se,Ae),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ae.width+"x"+ae.height+") to ("+se+"x"+Ae+")."),pe}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ae.width+"x"+ae.height+")."),C;return C}function p(C){return C.generateMipmaps&&C.minFilter!==vt&&C.minFilter!==bt}function f(C){n.generateMipmap(C)}function w(C,_,Z,ne,ae=!1){if(C!==null){if(n[C]!==void 0)return n[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let se=_;if(_===n.RED&&(Z===n.FLOAT&&(se=n.R32F),Z===n.HALF_FLOAT&&(se=n.R16F),Z===n.UNSIGNED_BYTE&&(se=n.R8)),_===n.RED_INTEGER&&(Z===n.UNSIGNED_BYTE&&(se=n.R8UI),Z===n.UNSIGNED_SHORT&&(se=n.R16UI),Z===n.UNSIGNED_INT&&(se=n.R32UI),Z===n.BYTE&&(se=n.R8I),Z===n.SHORT&&(se=n.R16I),Z===n.INT&&(se=n.R32I)),_===n.RG&&(Z===n.FLOAT&&(se=n.RG32F),Z===n.HALF_FLOAT&&(se=n.RG16F),Z===n.UNSIGNED_BYTE&&(se=n.RG8)),_===n.RG_INTEGER&&(Z===n.UNSIGNED_BYTE&&(se=n.RG8UI),Z===n.UNSIGNED_SHORT&&(se=n.RG16UI),Z===n.UNSIGNED_INT&&(se=n.RG32UI),Z===n.BYTE&&(se=n.RG8I),Z===n.SHORT&&(se=n.RG16I),Z===n.INT&&(se=n.RG32I)),_===n.RGB&&Z===n.UNSIGNED_INT_5_9_9_9_REV&&(se=n.RGB9_E5),_===n.RGBA){let Ae=ae?ws:ut.getTransfer(ne);Z===n.FLOAT&&(se=n.RGBA32F),Z===n.HALF_FLOAT&&(se=n.RGBA16F),Z===n.UNSIGNED_BYTE&&(se=Ae===pt?n.SRGB8_ALPHA8:n.RGBA8),Z===n.UNSIGNED_SHORT_4_4_4_4&&(se=n.RGBA4),Z===n.UNSIGNED_SHORT_5_5_5_1&&(se=n.RGB5_A1)}return(se===n.R16F||se===n.R32F||se===n.RG16F||se===n.RG32F||se===n.RGBA16F||se===n.RGBA32F)&&e.get("EXT_color_buffer_float"),se}function M(C,_){return p(C)===!0||C.isFramebufferTexture&&C.minFilter!==vt&&C.minFilter!==bt?Math.log2(Math.max(_.width,_.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?_.mipmaps.length:1}function E(C){let _=C.target;_.removeEventListener("dispose",E),A(_),_.isVideoTexture&&u.delete(_)}function N(C){let _=C.target;_.removeEventListener("dispose",N),P(_)}function A(C){let _=i.get(C);if(_.__webglInit===void 0)return;let Z=C.source,ne=h.get(Z);if(ne){let ae=ne[_.__cacheKey];ae.usedTimes--,ae.usedTimes===0&&T(C),Object.keys(ne).length===0&&h.delete(Z)}i.remove(C)}function T(C){let _=i.get(C);n.deleteTexture(_.__webglTexture);let Z=C.source,ne=h.get(Z);delete ne[_.__cacheKey],o.memory.textures--}function P(C){let _=i.get(C);if(C.depthTexture&&C.depthTexture.dispose(),C.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(_.__webglFramebuffer[ne]))for(let ae=0;ae<_.__webglFramebuffer[ne].length;ae++)n.deleteFramebuffer(_.__webglFramebuffer[ne][ae]);else n.deleteFramebuffer(_.__webglFramebuffer[ne]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[ne])}else{if(Array.isArray(_.__webglFramebuffer))for(let ne=0;ne<_.__webglFramebuffer.length;ne++)n.deleteFramebuffer(_.__webglFramebuffer[ne]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let ne=0;ne<_.__webglColorRenderbuffer.length;ne++)_.__webglColorRenderbuffer[ne]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[ne]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let Z=C.textures;for(let ne=0,ae=Z.length;ne<ae;ne++){let se=i.get(Z[ne]);se.__webglTexture&&(n.deleteTexture(se.__webglTexture),o.memory.textures--),i.remove(Z[ne])}i.remove(C)}let S=0;function y(){S=0}function L(){let C=S;return C>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+r.maxTextures),S+=1,C}function W(C){let _=[];return _.push(C.wrapS),_.push(C.wrapT),_.push(C.wrapR||0),_.push(C.magFilter),_.push(C.minFilter),_.push(C.anisotropy),_.push(C.internalFormat),_.push(C.format),_.push(C.type),_.push(C.generateMipmaps),_.push(C.premultiplyAlpha),_.push(C.flipY),_.push(C.unpackAlignment),_.push(C.colorSpace),_.join()}function D(C,_){let Z=i.get(C);if(C.isVideoTexture&&De(C),C.isRenderTargetTexture===!1&&C.version>0&&Z.__version!==C.version){let ne=C.image;if(ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{xe(Z,C,_);return}}t.bindTexture(n.TEXTURE_2D,Z.__webglTexture,n.TEXTURE0+_)}function G(C,_){let Z=i.get(C);if(C.version>0&&Z.__version!==C.version){xe(Z,C,_);return}t.bindTexture(n.TEXTURE_2D_ARRAY,Z.__webglTexture,n.TEXTURE0+_)}function ee(C,_){let Z=i.get(C);if(C.version>0&&Z.__version!==C.version){xe(Z,C,_);return}t.bindTexture(n.TEXTURE_3D,Z.__webglTexture,n.TEXTURE0+_)}function U(C,_){let Z=i.get(C);if(C.version>0&&Z.__version!==C.version){re(Z,C,_);return}t.bindTexture(n.TEXTURE_CUBE_MAP,Z.__webglTexture,n.TEXTURE0+_)}let z={[Pn]:n.REPEAT,[en]:n.CLAMP_TO_EDGE,[Qo]:n.MIRRORED_REPEAT},B={[vt]:n.NEAREST,[kd]:n.NEAREST_MIPMAP_NEAREST,[Zr]:n.NEAREST_MIPMAP_LINEAR,[bt]:n.LINEAR,[mo]:n.LINEAR_MIPMAP_NEAREST,[Ft]:n.LINEAR_MIPMAP_LINEAR},J={[ef]:n.NEVER,[af]:n.ALWAYS,[tf]:n.LESS,[fu]:n.LEQUAL,[nf]:n.EQUAL,[of]:n.GEQUAL,[rf]:n.GREATER,[sf]:n.NOTEQUAL};function te(C,_){if(_.type===Jn&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===bt||_.magFilter===mo||_.magFilter===Zr||_.magFilter===Ft||_.minFilter===bt||_.minFilter===mo||_.minFilter===Zr||_.minFilter===Ft)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,z[_.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,z[_.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,z[_.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,B[_.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,B[_.minFilter]),_.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,J[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===vt||_.minFilter!==Zr&&_.minFilter!==Ft||_.type===Jn&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let Z=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,r.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function ie(C,_){let Z=!1;C.__webglInit===void 0&&(C.__webglInit=!0,_.addEventListener("dispose",E));let ne=_.source,ae=h.get(ne);ae===void 0&&(ae={},h.set(ne,ae));let se=W(_);if(se!==C.__cacheKey){ae[se]===void 0&&(ae[se]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,Z=!0),ae[se].usedTimes++;let Ae=ae[C.__cacheKey];Ae!==void 0&&(ae[C.__cacheKey].usedTimes--,Ae.usedTimes===0&&T(_)),C.__cacheKey=se,C.__webglTexture=ae[se].texture}return Z}function xe(C,_,Z){let ne=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(ne=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(ne=n.TEXTURE_3D);let ae=ie(C,_),se=_.source;t.bindTexture(ne,C.__webglTexture,n.TEXTURE0+Z);let Ae=i.get(se);if(se.version!==Ae.__version||ae===!0){t.activeTexture(n.TEXTURE0+Z);let pe=ut.getPrimaries(ut.workingColorSpace),ue=_.colorSpace===Dt?null:ut.getPrimaries(_.colorSpace),Fe=_.colorSpace===Dt||pe===ue?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe);let he=g(_.image,!1,r.maxTextureSize);he=Ee(_,he);let be=s.convert(_.format,_.colorSpace),Be=s.convert(_.type),Te=w(_.internalFormat,be,Be,_.colorSpace,_.isVideoTexture);te(ne,_);let fe,ke=_.mipmaps,qe=_.isVideoTexture!==!0,ot=Ae.__version===void 0||ae===!0,Ge=se.dataReady,v=M(_,he);if(_.isDepthTexture)Te=n.DEPTH_COMPONENT16,_.type===Jn?Te=n.DEPTH_COMPONENT32F:_.type===rr?Te=n.DEPTH_COMPONENT24:_.type===Vr&&(Te=n.DEPTH24_STENCIL8),ot&&(qe?t.texStorage2D(n.TEXTURE_2D,1,Te,he.width,he.height):t.texImage2D(n.TEXTURE_2D,0,Te,he.width,he.height,0,be,Be,null));else if(_.isDataTexture)if(ke.length>0){qe&&ot&&t.texStorage2D(n.TEXTURE_2D,v,Te,ke[0].width,ke[0].height);for(let V=0,O=ke.length;V<O;V++)fe=ke[V],qe?Ge&&t.texSubImage2D(n.TEXTURE_2D,V,0,0,fe.width,fe.height,be,Be,fe.data):t.texImage2D(n.TEXTURE_2D,V,Te,fe.width,fe.height,0,be,Be,fe.data);_.generateMipmaps=!1}else qe?(ot&&t.texStorage2D(n.TEXTURE_2D,v,Te,he.width,he.height),Ge&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,he.width,he.height,be,Be,he.data)):t.texImage2D(n.TEXTURE_2D,0,Te,he.width,he.height,0,be,Be,he.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){qe&&ot&&t.texStorage3D(n.TEXTURE_2D_ARRAY,v,Te,ke[0].width,ke[0].height,he.depth);for(let V=0,O=ke.length;V<O;V++)fe=ke[V],_.format!==Wt?be!==null?qe?Ge&&t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,V,0,0,0,fe.width,fe.height,he.depth,be,fe.data,0,0):t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,V,Te,fe.width,fe.height,he.depth,0,fe.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):qe?Ge&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,V,0,0,0,fe.width,fe.height,he.depth,be,Be,fe.data):t.texImage3D(n.TEXTURE_2D_ARRAY,V,Te,fe.width,fe.height,he.depth,0,be,Be,fe.data)}else{qe&&ot&&t.texStorage2D(n.TEXTURE_2D,v,Te,ke[0].width,ke[0].height);for(let V=0,O=ke.length;V<O;V++)fe=ke[V],_.format!==Wt?be!==null?qe?Ge&&t.compressedTexSubImage2D(n.TEXTURE_2D,V,0,0,fe.width,fe.height,be,fe.data):t.compressedTexImage2D(n.TEXTURE_2D,V,Te,fe.width,fe.height,0,fe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):qe?Ge&&t.texSubImage2D(n.TEXTURE_2D,V,0,0,fe.width,fe.height,be,Be,fe.data):t.texImage2D(n.TEXTURE_2D,V,Te,fe.width,fe.height,0,be,Be,fe.data)}else if(_.isDataArrayTexture)qe?(ot&&t.texStorage3D(n.TEXTURE_2D_ARRAY,v,Te,he.width,he.height,he.depth),Ge&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,he.width,he.height,he.depth,be,Be,he.data)):t.texImage3D(n.TEXTURE_2D_ARRAY,0,Te,he.width,he.height,he.depth,0,be,Be,he.data);else if(_.isData3DTexture)qe?(ot&&t.texStorage3D(n.TEXTURE_3D,v,Te,he.width,he.height,he.depth),Ge&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,he.width,he.height,he.depth,be,Be,he.data)):t.texImage3D(n.TEXTURE_3D,0,Te,he.width,he.height,he.depth,0,be,Be,he.data);else if(_.isFramebufferTexture){if(ot)if(qe)t.texStorage2D(n.TEXTURE_2D,v,Te,he.width,he.height);else{let V=he.width,O=he.height;for(let oe=0;oe<v;oe++)t.texImage2D(n.TEXTURE_2D,oe,Te,V,O,0,be,Be,null),V>>=1,O>>=1}}else if(ke.length>0){if(qe&&ot){let V=nt(ke[0]);t.texStorage2D(n.TEXTURE_2D,v,Te,V.width,V.height)}for(let V=0,O=ke.length;V<O;V++)fe=ke[V],qe?Ge&&t.texSubImage2D(n.TEXTURE_2D,V,0,0,be,Be,fe):t.texImage2D(n.TEXTURE_2D,V,Te,be,Be,fe);_.generateMipmaps=!1}else if(qe){if(ot){let V=nt(he);t.texStorage2D(n.TEXTURE_2D,v,Te,V.width,V.height)}Ge&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,be,Be,he)}else t.texImage2D(n.TEXTURE_2D,0,Te,be,Be,he);p(_)&&f(ne),Ae.__version=se.version,_.onUpdate&&_.onUpdate(_)}C.__version=_.version}function re(C,_,Z){if(_.image.length!==6)return;let ne=ie(C,_),ae=_.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+Z);let se=i.get(ae);if(ae.version!==se.__version||ne===!0){t.activeTexture(n.TEXTURE0+Z);let Ae=ut.getPrimaries(ut.workingColorSpace),pe=_.colorSpace===Dt?null:ut.getPrimaries(_.colorSpace),ue=_.colorSpace===Dt||Ae===pe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ue);let Fe=_.isCompressedTexture||_.image[0].isCompressedTexture,he=_.image[0]&&_.image[0].isDataTexture,be=[];for(let O=0;O<6;O++)!Fe&&!he?be[O]=g(_.image[O],!0,r.maxCubemapSize):be[O]=he?_.image[O].image:_.image[O],be[O]=Ee(_,be[O]);let Be=be[0],Te=s.convert(_.format,_.colorSpace),fe=s.convert(_.type),ke=w(_.internalFormat,Te,fe,_.colorSpace),qe=_.isVideoTexture!==!0,ot=se.__version===void 0||ne===!0,Ge=ae.dataReady,v=M(_,Be);te(n.TEXTURE_CUBE_MAP,_);let V;if(Fe){qe&&ot&&t.texStorage2D(n.TEXTURE_CUBE_MAP,v,ke,Be.width,Be.height);for(let O=0;O<6;O++){V=be[O].mipmaps;for(let oe=0;oe<V.length;oe++){let de=V[oe];_.format!==Wt?Te!==null?qe?Ge&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe,0,0,de.width,de.height,Te,de.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe,ke,de.width,de.height,0,de.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):qe?Ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe,0,0,de.width,de.height,Te,fe,de.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe,ke,de.width,de.height,0,Te,fe,de.data)}}}else{if(V=_.mipmaps,qe&&ot){V.length>0&&v++;let O=nt(be[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,v,ke,O.width,O.height)}for(let O=0;O<6;O++)if(he){qe?Ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,0,0,0,be[O].width,be[O].height,Te,fe,be[O].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,0,ke,be[O].width,be[O].height,0,Te,fe,be[O].data);for(let oe=0;oe<V.length;oe++){let We=V[oe].image[O].image;qe?Ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe+1,0,0,We.width,We.height,Te,fe,We.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe+1,ke,We.width,We.height,0,Te,fe,We.data)}}else{qe?Ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,0,0,0,Te,fe,be[O]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,0,ke,Te,fe,be[O]);for(let oe=0;oe<V.length;oe++){let de=V[oe];qe?Ge&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe+1,0,0,Te,fe,de.image[O]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+O,oe+1,ke,Te,fe,de.image[O])}}}p(_)&&f(n.TEXTURE_CUBE_MAP),se.__version=ae.version,_.onUpdate&&_.onUpdate(_)}C.__version=_.version}function F(C,_,Z,ne,ae,se){let Ae=s.convert(Z.format,Z.colorSpace),pe=s.convert(Z.type),ue=w(Z.internalFormat,Ae,pe,Z.colorSpace);if(!i.get(_).__hasExternalTextures){let he=Math.max(1,_.width>>se),be=Math.max(1,_.height>>se);ae===n.TEXTURE_3D||ae===n.TEXTURE_2D_ARRAY?t.texImage3D(ae,se,ue,he,be,_.depth,0,Ae,pe,null):t.texImage2D(ae,se,ue,he,be,0,Ae,pe,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),He(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ne,ae,i.get(Z).__webglTexture,0,Ie(_)):(ae===n.TEXTURE_2D||ae>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ae<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ne,ae,i.get(Z).__webglTexture,se),t.bindFramebuffer(n.FRAMEBUFFER,null)}function X(C,_,Z){if(n.bindRenderbuffer(n.RENDERBUFFER,C),_.depthBuffer&&!_.stencilBuffer){let ne=n.DEPTH_COMPONENT24;if(Z||He(_)){let ae=_.depthTexture;ae&&ae.isDepthTexture&&(ae.type===Jn?ne=n.DEPTH_COMPONENT32F:ae.type===rr&&(ne=n.DEPTH_COMPONENT24));let se=Ie(_);He(_)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,se,ne,_.width,_.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,se,ne,_.width,_.height)}else n.renderbufferStorage(n.RENDERBUFFER,ne,_.width,_.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,C)}else if(_.depthBuffer&&_.stencilBuffer){let ne=Ie(_);Z&&He(_)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,ne,n.DEPTH24_STENCIL8,_.width,_.height):He(_)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ne,n.DEPTH24_STENCIL8,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,C)}else{let ne=_.textures;for(let ae=0;ae<ne.length;ae++){let se=ne[ae],Ae=s.convert(se.format,se.colorSpace),pe=s.convert(se.type),ue=w(se.internalFormat,Ae,pe,se.colorSpace),Fe=Ie(_);Z&&He(_)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Fe,ue,_.width,_.height):He(_)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Fe,ue,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,ue,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function q(C,_){if(_&&_.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(_.depthTexture).__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),D(_.depthTexture,0);let ne=i.get(_.depthTexture).__webglTexture,ae=Ie(_);if(_.depthTexture.format===Qi)He(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0,ae):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0);else if(_.depthTexture.format===Pr)He(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0,ae):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0);else throw new Error("Unknown depthTexture format")}function j(C){let _=i.get(C),Z=C.isWebGLCubeRenderTarget===!0;if(C.depthTexture&&!_.__autoAllocateDepthBuffer){if(Z)throw new Error("target.depthTexture not supported in Cube render targets");q(_.__webglFramebuffer,C)}else if(Z){_.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[ne]),_.__webglDepthbuffer[ne]=n.createRenderbuffer(),X(_.__webglDepthbuffer[ne],C,!1)}else t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer=n.createRenderbuffer(),X(_.__webglDepthbuffer,C,!1);t.bindFramebuffer(n.FRAMEBUFFER,null)}function me(C,_,Z){let ne=i.get(C);_!==void 0&&F(ne.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),Z!==void 0&&j(C)}function Se(C){let _=C.texture,Z=i.get(C),ne=i.get(_);C.addEventListener("dispose",N);let ae=C.textures,se=C.isWebGLCubeRenderTarget===!0,Ae=ae.length>1;if(Ae||(ne.__webglTexture===void 0&&(ne.__webglTexture=n.createTexture()),ne.__version=_.version,o.memory.textures++),se){Z.__webglFramebuffer=[];for(let pe=0;pe<6;pe++)if(_.mipmaps&&_.mipmaps.length>0){Z.__webglFramebuffer[pe]=[];for(let ue=0;ue<_.mipmaps.length;ue++)Z.__webglFramebuffer[pe][ue]=n.createFramebuffer()}else Z.__webglFramebuffer[pe]=n.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){Z.__webglFramebuffer=[];for(let pe=0;pe<_.mipmaps.length;pe++)Z.__webglFramebuffer[pe]=n.createFramebuffer()}else Z.__webglFramebuffer=n.createFramebuffer();if(Ae)for(let pe=0,ue=ae.length;pe<ue;pe++){let Fe=i.get(ae[pe]);Fe.__webglTexture===void 0&&(Fe.__webglTexture=n.createTexture(),o.memory.textures++)}if(C.samples>0&&He(C)===!1){Z.__webglMultisampledFramebuffer=n.createFramebuffer(),Z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let pe=0;pe<ae.length;pe++){let ue=ae[pe];Z.__webglColorRenderbuffer[pe]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,Z.__webglColorRenderbuffer[pe]);let Fe=s.convert(ue.format,ue.colorSpace),he=s.convert(ue.type),be=w(ue.internalFormat,Fe,he,ue.colorSpace,C.isXRRenderTarget===!0),Be=Ie(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,Be,be,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.RENDERBUFFER,Z.__webglColorRenderbuffer[pe])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(Z.__webglDepthRenderbuffer=n.createRenderbuffer(),X(Z.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(se){t.bindTexture(n.TEXTURE_CUBE_MAP,ne.__webglTexture),te(n.TEXTURE_CUBE_MAP,_);for(let pe=0;pe<6;pe++)if(_.mipmaps&&_.mipmaps.length>0)for(let ue=0;ue<_.mipmaps.length;ue++)F(Z.__webglFramebuffer[pe][ue],C,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,ue);else F(Z.__webglFramebuffer[pe],C,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0);p(_)&&f(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ae){for(let pe=0,ue=ae.length;pe<ue;pe++){let Fe=ae[pe],he=i.get(Fe);t.bindTexture(n.TEXTURE_2D,he.__webglTexture),te(n.TEXTURE_2D,Fe),F(Z.__webglFramebuffer,C,Fe,n.COLOR_ATTACHMENT0+pe,n.TEXTURE_2D,0),p(Fe)&&f(n.TEXTURE_2D)}t.unbindTexture()}else{let pe=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(pe=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(pe,ne.__webglTexture),te(pe,_),_.mipmaps&&_.mipmaps.length>0)for(let ue=0;ue<_.mipmaps.length;ue++)F(Z.__webglFramebuffer[ue],C,_,n.COLOR_ATTACHMENT0,pe,ue);else F(Z.__webglFramebuffer,C,_,n.COLOR_ATTACHMENT0,pe,0);p(_)&&f(pe),t.unbindTexture()}C.depthBuffer&&j(C)}function k(C){let _=C.textures;for(let Z=0,ne=_.length;Z<ne;Z++){let ae=_[Z];if(p(ae)){let se=C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,Ae=i.get(ae).__webglTexture;t.bindTexture(se,Ae),f(se),t.unbindTexture()}}}let Oe=[],ye=[];function Pe(C){if(C.samples>0){if(He(C)===!1){let _=C.textures,Z=C.width,ne=C.height,ae=n.COLOR_BUFFER_BIT,se=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ae=i.get(C),pe=_.length>1;if(pe)for(let ue=0;ue<_.length;ue++)t.bindFramebuffer(n.FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ae.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ae.__webglFramebuffer);for(let ue=0;ue<_.length;ue++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(ae|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(ae|=n.STENCIL_BUFFER_BIT)),pe){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ae.__webglColorRenderbuffer[ue]);let Fe=i.get(_[ue]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Fe,0)}n.blitFramebuffer(0,0,Z,ne,0,0,Z,ne,ae,n.NEAREST),c===!0&&(Oe.length=0,ye.length=0,Oe.push(n.COLOR_ATTACHMENT0+ue),C.depthBuffer&&C.resolveDepthBuffer===!1&&(Oe.push(se),ye.push(se),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ye)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Oe))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),pe)for(let ue=0;ue<_.length;ue++){t.bindFramebuffer(n.FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.RENDERBUFFER,Ae.__webglColorRenderbuffer[ue]);let Fe=i.get(_[ue]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ae.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.TEXTURE_2D,Fe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ae.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&c){let _=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function Ie(C){return Math.min(r.maxSamples,C.samples)}function He(C){let _=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function De(C){let _=o.render.frame;u.get(C)!==_&&(u.set(C,_),C.update())}function Ee(C,_){let Z=C.colorSpace,ne=C.format,ae=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||Z!==ii&&Z!==Dt&&(ut.getTransfer(Z)===pt?(ne!==Wt||ae!==ln)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",Z)),_}function nt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=L,this.resetTextureUnits=y,this.setTexture2D=D,this.setTexture2DArray=G,this.setTexture3D=ee,this.setTextureCube=U,this.rebindTextures=me,this.setupRenderTarget=Se,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=Pe,this.setupDepthRenderbuffer=j,this.setupFrameBufferTexture=F,this.useMultisampledRTT=He}function u1(n,e){function t(i,r=Dt){let s,o=ut.getTransfer(r);if(i===ln)return n.UNSIGNED_BYTE;if(i===au)return n.UNSIGNED_SHORT_4_4_4_4;if(i===lu)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Gd)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Vd)return n.BYTE;if(i===Hd)return n.SHORT;if(i===ou)return n.UNSIGNED_SHORT;if(i===Ks)return n.INT;if(i===rr)return n.UNSIGNED_INT;if(i===Jn)return n.FLOAT;if(i===js)return n.HALF_FLOAT;if(i===Wd)return n.ALPHA;if(i===Xd)return n.RGB;if(i===Wt)return n.RGBA;if(i===qd)return n.LUMINANCE;if(i===Yd)return n.LUMINANCE_ALPHA;if(i===Qi)return n.DEPTH_COMPONENT;if(i===Pr)return n.DEPTH_STENCIL;if(i===$d)return n.RED;if(i===cu)return n.RED_INTEGER;if(i===Zd)return n.RG;if(i===uu)return n.RG_INTEGER;if(i===hu)return n.RGBA_INTEGER;if(i===go||i===xo||i===vo||i===yo)if(o===pt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===go)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===xo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===vo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===yo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===go)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===xo)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===vo)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===yo)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Pl||i===Ll||i===Dl||i===Nl)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Pl)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ll)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Dl)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Nl)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ul||i===Fl||i===Ol)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===Ul||i===Fl)return o===pt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Ol)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Bl||i===zl||i===kl||i===Vl||i===Hl||i===Gl||i===Wl||i===Xl||i===ql||i===Yl||i===$l||i===Zl||i===Kl||i===jl)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Bl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===zl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===kl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Vl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Hl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Gl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Wl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Xl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ql)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Yl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===$l)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Zl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Kl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===jl)return o===pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===_o||i===Jl||i===Ql)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===_o)return o===pt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Jl)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ql)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Kd||i===ec||i===tc||i===nc)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===_o)return s.COMPRESSED_RED_RGTC1_EXT;if(i===ec)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===tc)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===nc)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Vr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var fa=class extends Gt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},an=class extends Xt{constructor(){super(),this.isGroup=!0,this.type="Group"}},h1={type:"move"},Ir=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new an,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new an,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new an,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let g of e.hand.values()){let p=t.getJointPose(g,i),f=this._getHandJoint(l,g);p!==null&&(f.matrix.fromArray(p.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=p.radius),f.visible=p!==null}let u=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],h=u.position.distanceTo(d.position),m=.02,x=.005;l.inputState.pinching&&h>m+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&h<=m-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(h1)))}return a!==null&&(a.visible=r!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new an;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},d1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,f1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,pa=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){let r=new Kt,s=e.properties.get(r);s.__webglTexture=t.texture,(t.depthNear!=i.depthNear||t.depthFar!=i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}render(e,t){if(this.texture!==null){if(this.mesh===null){let i=t.cameras[0].viewport,r=new hn({vertexShader:d1,fragmentShader:f1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new Nt(new ar(20,20),r)}e.render(this.mesh,t)}}reset(){this.texture=null,this.mesh=null}},ma=class extends Ln{constructor(e,t){super();let i=this,r=null,s=1,o=null,a="local-floor",c=1,l=null,u=null,d=null,h=null,m=null,x=null,g=new pa,p=t.getContextAttributes(),f=null,w=null,M=[],E=[],N=new Ue,A=null,T=new Gt;T.layers.enable(1),T.viewport=new st;let P=new Gt;P.layers.enable(2),P.viewport=new st;let S=[T,P],y=new fa;y.layers.enable(1),y.layers.enable(2);let L=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(F){let X=M[F];return X===void 0&&(X=new Ir,M[F]=X),X.getTargetRaySpace()},this.getControllerGrip=function(F){let X=M[F];return X===void 0&&(X=new Ir,M[F]=X),X.getGripSpace()},this.getHand=function(F){let X=M[F];return X===void 0&&(X=new Ir,M[F]=X),X.getHandSpace()};function D(F){let X=E.indexOf(F.inputSource);if(X===-1)return;let q=M[X];q!==void 0&&(q.update(F.inputSource,F.frame,l||o),q.dispatchEvent({type:F.type,data:F.inputSource}))}function G(){r.removeEventListener("select",D),r.removeEventListener("selectstart",D),r.removeEventListener("selectend",D),r.removeEventListener("squeeze",D),r.removeEventListener("squeezestart",D),r.removeEventListener("squeezeend",D),r.removeEventListener("end",G),r.removeEventListener("inputsourceschange",ee);for(let F=0;F<M.length;F++){let X=E[F];X!==null&&(E[F]=null,M[F].disconnect(X))}L=null,W=null,g.reset(),e.setRenderTarget(f),m=null,h=null,d=null,r=null,w=null,re.stop(),i.isPresenting=!1,e.setPixelRatio(A),e.setSize(N.width,N.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(F){s=F,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(F){a=F,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(F){l=F},this.getBaseLayer=function(){return h!==null?h:m},this.getBinding=function(){return d},this.getFrame=function(){return x},this.getSession=function(){return r},this.setSession=async function(F){if(r=F,r!==null){if(f=e.getRenderTarget(),r.addEventListener("select",D),r.addEventListener("selectstart",D),r.addEventListener("selectend",D),r.addEventListener("squeeze",D),r.addEventListener("squeezestart",D),r.addEventListener("squeezeend",D),r.addEventListener("end",G),r.addEventListener("inputsourceschange",ee),p.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(N),r.renderState.layers===void 0){let X={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:s};m=new XRWebGLLayer(r,t,X),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),w=new Xn(m.framebufferWidth,m.framebufferHeight,{format:Wt,type:ln,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil})}else{let X=null,q=null,j=null;p.depth&&(j=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,X=p.stencil?Pr:Qi,q=p.stencil?Vr:rr);let me={colorFormat:t.RGBA8,depthFormat:j,scaleFactor:s};d=new XRWebGLBinding(r,t),h=d.createProjectionLayer(me),r.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),w=new Xn(h.textureWidth,h.textureHeight,{format:Wt,type:ln,depthTexture:new Us(h.textureWidth,h.textureHeight,q,void 0,void 0,void 0,void 0,void 0,void 0,X),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await r.requestReferenceSpace(a),re.setContext(r),re.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode};function ee(F){for(let X=0;X<F.removed.length;X++){let q=F.removed[X],j=E.indexOf(q);j>=0&&(E[j]=null,M[j].disconnect(q))}for(let X=0;X<F.added.length;X++){let q=F.added[X],j=E.indexOf(q);if(j===-1){for(let Se=0;Se<M.length;Se++)if(Se>=E.length){E.push(q),j=Se;break}else if(E[Se]===null){E[Se]=q,j=Se;break}if(j===-1)break}let me=M[j];me&&me.connect(q)}}let U=new R,z=new R;function B(F,X,q){U.setFromMatrixPosition(X.matrixWorld),z.setFromMatrixPosition(q.matrixWorld);let j=U.distanceTo(z),me=X.projectionMatrix.elements,Se=q.projectionMatrix.elements,k=me[14]/(me[10]-1),Oe=me[14]/(me[10]+1),ye=(me[9]+1)/me[5],Pe=(me[9]-1)/me[5],Ie=(me[8]-1)/me[0],He=(Se[8]+1)/Se[0],De=k*Ie,Ee=k*He,nt=j/(-Ie+He),C=nt*-Ie;X.matrixWorld.decompose(F.position,F.quaternion,F.scale),F.translateX(C),F.translateZ(nt),F.matrixWorld.compose(F.position,F.quaternion,F.scale),F.matrixWorldInverse.copy(F.matrixWorld).invert();let _=k+nt,Z=Oe+nt,ne=De-C,ae=Ee+(j-C),se=ye*Oe/Z*_,Ae=Pe*Oe/Z*_;F.projectionMatrix.makePerspective(ne,ae,se,Ae,_,Z),F.projectionMatrixInverse.copy(F.projectionMatrix).invert()}function J(F,X){X===null?F.matrixWorld.copy(F.matrix):F.matrixWorld.multiplyMatrices(X.matrixWorld,F.matrix),F.matrixWorldInverse.copy(F.matrixWorld).invert()}this.updateCamera=function(F){if(r===null)return;g.texture!==null&&(F.near=g.depthNear,F.far=g.depthFar),y.near=P.near=T.near=F.near,y.far=P.far=T.far=F.far,(L!==y.near||W!==y.far)&&(r.updateRenderState({depthNear:y.near,depthFar:y.far}),L=y.near,W=y.far,T.near=L,T.far=W,P.near=L,P.far=W,T.updateProjectionMatrix(),P.updateProjectionMatrix(),F.updateProjectionMatrix());let X=F.parent,q=y.cameras;J(y,X);for(let j=0;j<q.length;j++)J(q[j],X);q.length===2?B(y,T,P):y.projectionMatrix.copy(T.projectionMatrix),te(F,y,X)};function te(F,X,q){q===null?F.matrix.copy(X.matrixWorld):(F.matrix.copy(q.matrixWorld),F.matrix.invert(),F.matrix.multiply(X.matrixWorld)),F.matrix.decompose(F.position,F.quaternion,F.scale),F.updateMatrixWorld(!0),F.projectionMatrix.copy(X.projectionMatrix),F.projectionMatrixInverse.copy(X.projectionMatrixInverse),F.isPerspectiveCamera&&(F.fov=Lr*2*Math.atan(1/F.projectionMatrix.elements[5]),F.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(h===null&&m===null))return c},this.setFoveation=function(F){c=F,h!==null&&(h.fixedFoveation=F),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=F)},this.hasDepthSensing=function(){return g.texture!==null};let ie=null;function xe(F,X){if(u=X.getViewerPose(l||o),x=X,u!==null){let q=u.views;m!==null&&(e.setRenderTargetFramebuffer(w,m.framebuffer),e.setRenderTarget(w));let j=!1;q.length!==y.cameras.length&&(y.cameras.length=0,j=!0);for(let Se=0;Se<q.length;Se++){let k=q[Se],Oe=null;if(m!==null)Oe=m.getViewport(k);else{let Pe=d.getViewSubImage(h,k);Oe=Pe.viewport,Se===0&&(e.setRenderTargetTextures(w,Pe.colorTexture,h.ignoreDepthValues?void 0:Pe.depthStencilTexture),e.setRenderTarget(w))}let ye=S[Se];ye===void 0&&(ye=new Gt,ye.layers.enable(Se),ye.viewport=new st,S[Se]=ye),ye.matrix.fromArray(k.transform.matrix),ye.matrix.decompose(ye.position,ye.quaternion,ye.scale),ye.projectionMatrix.fromArray(k.projectionMatrix),ye.projectionMatrixInverse.copy(ye.projectionMatrix).invert(),ye.viewport.set(Oe.x,Oe.y,Oe.width,Oe.height),Se===0&&(y.matrix.copy(ye.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),j===!0&&y.cameras.push(ye)}let me=r.enabledFeatures;if(me&&me.includes("depth-sensing")){let Se=d.getDepthInformation(q[0]);Se&&Se.isValid&&Se.texture&&g.init(e,Se,r.renderState)}}for(let q=0;q<M.length;q++){let j=E[q],me=M[q];j!==null&&me!==void 0&&me.update(j,X,l||o)}g.render(e,y),ie&&ie(F,X),X.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:X}),x=null}let re=new xu;re.setAnimationLoop(xe),this.setAnimationLoop=function(F){ie=F},this.dispose=function(){}}},hi=new Dn,p1=new Ke;function m1(n,e){function t(p,f){p.matrixAutoUpdate===!0&&p.updateMatrix(),f.value.copy(p.matrix)}function i(p,f){f.color.getRGB(p.fogColor.value,gu(n)),f.isFog?(p.fogNear.value=f.near,p.fogFar.value=f.far):f.isFogExp2&&(p.fogDensity.value=f.density)}function r(p,f,w,M,E){f.isMeshBasicMaterial||f.isMeshLambertMaterial?s(p,f):f.isMeshToonMaterial?(s(p,f),d(p,f)):f.isMeshPhongMaterial?(s(p,f),u(p,f)):f.isMeshStandardMaterial?(s(p,f),h(p,f),f.isMeshPhysicalMaterial&&m(p,f,E)):f.isMeshMatcapMaterial?(s(p,f),x(p,f)):f.isMeshDepthMaterial?s(p,f):f.isMeshDistanceMaterial?(s(p,f),g(p,f)):f.isMeshNormalMaterial?s(p,f):f.isLineBasicMaterial?(o(p,f),f.isLineDashedMaterial&&a(p,f)):f.isPointsMaterial?c(p,f,w,M):f.isSpriteMaterial?l(p,f):f.isShadowMaterial?(p.color.value.copy(f.color),p.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(p,f){p.opacity.value=f.opacity,f.color&&p.diffuse.value.copy(f.color),f.emissive&&p.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.bumpMap&&(p.bumpMap.value=f.bumpMap,t(f.bumpMap,p.bumpMapTransform),p.bumpScale.value=f.bumpScale,f.side===tn&&(p.bumpScale.value*=-1)),f.normalMap&&(p.normalMap.value=f.normalMap,t(f.normalMap,p.normalMapTransform),p.normalScale.value.copy(f.normalScale),f.side===tn&&p.normalScale.value.negate()),f.displacementMap&&(p.displacementMap.value=f.displacementMap,t(f.displacementMap,p.displacementMapTransform),p.displacementScale.value=f.displacementScale,p.displacementBias.value=f.displacementBias),f.emissiveMap&&(p.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,p.emissiveMapTransform)),f.specularMap&&(p.specularMap.value=f.specularMap,t(f.specularMap,p.specularMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest);let w=e.get(f),M=w.envMap,E=w.envMapRotation;if(M&&(p.envMap.value=M,hi.copy(E),hi.x*=-1,hi.y*=-1,hi.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(hi.y*=-1,hi.z*=-1),p.envMapRotation.value.setFromMatrix4(p1.makeRotationFromEuler(hi)),p.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=f.reflectivity,p.ior.value=f.ior,p.refractionRatio.value=f.refractionRatio),f.lightMap){p.lightMap.value=f.lightMap;let N=n._useLegacyLights===!0?Math.PI:1;p.lightMapIntensity.value=f.lightMapIntensity*N,t(f.lightMap,p.lightMapTransform)}f.aoMap&&(p.aoMap.value=f.aoMap,p.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,p.aoMapTransform))}function o(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform))}function a(p,f){p.dashSize.value=f.dashSize,p.totalSize.value=f.dashSize+f.gapSize,p.scale.value=f.scale}function c(p,f,w,M){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.size.value=f.size*w,p.scale.value=M*.5,f.map&&(p.map.value=f.map,t(f.map,p.uvTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function l(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.rotation.value=f.rotation,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function u(p,f){p.specular.value.copy(f.specular),p.shininess.value=Math.max(f.shininess,1e-4)}function d(p,f){f.gradientMap&&(p.gradientMap.value=f.gradientMap)}function h(p,f){p.metalness.value=f.metalness,f.metalnessMap&&(p.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,p.metalnessMapTransform)),p.roughness.value=f.roughness,f.roughnessMap&&(p.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,p.roughnessMapTransform)),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)}function m(p,f,w){p.ior.value=f.ior,f.sheen>0&&(p.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),p.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(p.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,p.sheenColorMapTransform)),f.sheenRoughnessMap&&(p.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,p.sheenRoughnessMapTransform))),f.clearcoat>0&&(p.clearcoat.value=f.clearcoat,p.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(p.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,p.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(p.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===tn&&p.clearcoatNormalScale.value.negate())),f.dispersion>0&&(p.dispersion.value=f.dispersion),f.iridescence>0&&(p.iridescence.value=f.iridescence,p.iridescenceIOR.value=f.iridescenceIOR,p.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(p.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,p.iridescenceMapTransform)),f.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),f.transmission>0&&(p.transmission.value=f.transmission,p.transmissionSamplerMap.value=w.texture,p.transmissionSamplerSize.value.set(w.width,w.height),f.transmissionMap&&(p.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,p.transmissionMapTransform)),p.thickness.value=f.thickness,f.thicknessMap&&(p.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=f.attenuationDistance,p.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(p.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(p.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=f.specularIntensity,p.specularColor.value.copy(f.specularColor),f.specularColorMap&&(p.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,p.specularColorMapTransform)),f.specularIntensityMap&&(p.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,p.specularIntensityMapTransform))}function x(p,f){f.matcap&&(p.matcap.value=f.matcap)}function g(p,f){let w=e.get(f).light;p.referencePosition.value.setFromMatrixPosition(w.matrixWorld),p.nearDistance.value=w.shadow.camera.near,p.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function g1(n,e,t,i){let r={},s={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(w,M){let E=M.program;i.uniformBlockBinding(w,E)}function l(w,M){let E=r[w.id];E===void 0&&(x(w),E=u(w),r[w.id]=E,w.addEventListener("dispose",p));let N=M.program;i.updateUBOMapping(w,N);let A=e.render.frame;s[w.id]!==A&&(h(w),s[w.id]=A)}function u(w){let M=d();w.__bindingPointIndex=M;let E=n.createBuffer(),N=w.__size,A=w.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,N,A),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,M,E),E}function d(){for(let w=0;w<a;w++)if(o.indexOf(w)===-1)return o.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(w){let M=r[w.id],E=w.uniforms,N=w.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let A=0,T=E.length;A<T;A++){let P=Array.isArray(E[A])?E[A]:[E[A]];for(let S=0,y=P.length;S<y;S++){let L=P[S];if(m(L,A,S,N)===!0){let W=L.__offset,D=Array.isArray(L.value)?L.value:[L.value],G=0;for(let ee=0;ee<D.length;ee++){let U=D[ee],z=g(U);typeof U=="number"||typeof U=="boolean"?(L.__data[0]=U,n.bufferSubData(n.UNIFORM_BUFFER,W+G,L.__data)):U.isMatrix3?(L.__data[0]=U.elements[0],L.__data[1]=U.elements[1],L.__data[2]=U.elements[2],L.__data[3]=0,L.__data[4]=U.elements[3],L.__data[5]=U.elements[4],L.__data[6]=U.elements[5],L.__data[7]=0,L.__data[8]=U.elements[6],L.__data[9]=U.elements[7],L.__data[10]=U.elements[8],L.__data[11]=0):(U.toArray(L.__data,G),G+=z.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,W,L.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function m(w,M,E,N){let A=w.value,T=M+"_"+E;if(N[T]===void 0)return typeof A=="number"||typeof A=="boolean"?N[T]=A:N[T]=A.clone(),!0;{let P=N[T];if(typeof A=="number"||typeof A=="boolean"){if(P!==A)return N[T]=A,!0}else if(P.equals(A)===!1)return P.copy(A),!0}return!1}function x(w){let M=w.uniforms,E=0,N=16;for(let T=0,P=M.length;T<P;T++){let S=Array.isArray(M[T])?M[T]:[M[T]];for(let y=0,L=S.length;y<L;y++){let W=S[y],D=Array.isArray(W.value)?W.value:[W.value];for(let G=0,ee=D.length;G<ee;G++){let U=D[G],z=g(U),B=E%N;B!==0&&N-B<z.boundary&&(E+=N-B),W.__data=new Float32Array(z.storage/Float32Array.BYTES_PER_ELEMENT),W.__offset=E,E+=z.storage}}}let A=E%N;return A>0&&(E+=N-A),w.__size=E,w.__cache={},this}function g(w){let M={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(M.boundary=4,M.storage=4):w.isVector2?(M.boundary=8,M.storage=8):w.isVector3||w.isColor?(M.boundary=16,M.storage=12):w.isVector4?(M.boundary=16,M.storage=16):w.isMatrix3?(M.boundary=48,M.storage=48):w.isMatrix4?(M.boundary=64,M.storage=64):w.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w),M}function p(w){let M=w.target;M.removeEventListener("dispose",p);let E=o.indexOf(M.__bindingPointIndex);o.splice(E,1),n.deleteBuffer(r[M.id]),delete r[M.id],delete s[M.id]}function f(){for(let w in r)n.deleteBuffer(r[w]);o=[],r={},s={}}return{bind:c,update:l,dispose:f}}var Fs=class{constructor(e={}){let{canvas:t=wf(),context:i=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1}=e;this.isWebGLRenderer=!0;let h;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=i.getContextAttributes().alpha}else h=o;let m=new Uint32Array(4),x=new Int32Array(4),g=null,p=null,f=[],w=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Jt,this._useLegacyLights=!1,this.toneMapping=Rn,this.toneMappingExposure=1;let M=this,E=!1,N=0,A=0,T=null,P=-1,S=null,y=new st,L=new st,W=null,D=new Ze(0),G=0,ee=t.width,U=t.height,z=1,B=null,J=null,te=new st(0,0,ee,U),ie=new st(0,0,ee,U),xe=!1,re=new Fr,F=!1,X=!1,q=new Ke,j=new R,me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Se(){return T===null?z:1}let k=i;function Oe(b,H){return t.getContext(b,H)}try{let b={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r164"),t.addEventListener("webglcontextlost",v,!1),t.addEventListener("webglcontextrestored",V,!1),t.addEventListener("webglcontextcreationerror",O,!1),k===null){let H="webgl2";if(k=Oe(H,b),k===null)throw Oe(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let ye,Pe,Ie,He,De,Ee,nt,C,_,Z,ne,ae,se,Ae,pe,ue,Fe,he,be,Be,Te,fe,ke,qe;function ot(){ye=new Ug(k),ye.init(),fe=new u1(k,ye),Pe=new Rg(k,ye,e,fe),Ie=new l1(k),He=new Bg(k),De=new K0,Ee=new c1(k,ye,Ie,De,Pe,fe,He),nt=new Pg(M),C=new Ng(M),_=new Xf(k),ke=new Ag(k,_),Z=new Fg(k,_,He,ke),ne=new kg(k,Z,_,He),be=new zg(k,Pe,Ee),ue=new Ig(De),ae=new Z0(M,nt,C,ye,Pe,ke,ue),se=new m1(M,De),Ae=new J0,pe=new r1(ye),he=new Tg(M,nt,C,Ie,ne,h,c),Fe=new a1(M,ne,Pe),qe=new g1(k,He,Pe,Ie),Be=new Cg(k,ye,He),Te=new Og(k,ye,He),He.programs=ae.programs,M.capabilities=Pe,M.extensions=ye,M.properties=De,M.renderLists=Ae,M.shadowMap=Fe,M.state=Ie,M.info=He}ot();let Ge=new ma(M,k);this.xr=Ge,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let b=ye.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=ye.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(b){b!==void 0&&(z=b,this.setSize(ee,U,!1))},this.getSize=function(b){return b.set(ee,U)},this.setSize=function(b,H,Q=!0){if(Ge.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}ee=b,U=H,t.width=Math.floor(b*z),t.height=Math.floor(H*z),Q===!0&&(t.style.width=b+"px",t.style.height=H+"px"),this.setViewport(0,0,b,H)},this.getDrawingBufferSize=function(b){return b.set(ee*z,U*z).floor()},this.setDrawingBufferSize=function(b,H,Q){ee=b,U=H,z=Q,t.width=Math.floor(b*Q),t.height=Math.floor(H*Q),this.setViewport(0,0,b,H)},this.getCurrentViewport=function(b){return b.copy(y)},this.getViewport=function(b){return b.copy(te)},this.setViewport=function(b,H,Q,Y){b.isVector4?te.set(b.x,b.y,b.z,b.w):te.set(b,H,Q,Y),Ie.viewport(y.copy(te).multiplyScalar(z).round())},this.getScissor=function(b){return b.copy(ie)},this.setScissor=function(b,H,Q,Y){b.isVector4?ie.set(b.x,b.y,b.z,b.w):ie.set(b,H,Q,Y),Ie.scissor(L.copy(ie).multiplyScalar(z).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(b){Ie.setScissorTest(xe=b)},this.setOpaqueSort=function(b){B=b},this.setTransparentSort=function(b){J=b},this.getClearColor=function(b){return b.copy(he.getClearColor())},this.setClearColor=function(){he.setClearColor.apply(he,arguments)},this.getClearAlpha=function(){return he.getClearAlpha()},this.setClearAlpha=function(){he.setClearAlpha.apply(he,arguments)},this.clear=function(b=!0,H=!0,Q=!0){let Y=0;if(b){let $=!1;if(T!==null){let ge=T.texture.format;$=ge===hu||ge===uu||ge===cu}if($){let ge=T.texture.type,we=ge===ln||ge===rr||ge===ou||ge===Vr||ge===au||ge===lu,Ce=he.getClearColor(),Ne=he.getClearAlpha(),Ve=Ce.r,Ye=Ce.g,$e=Ce.b;we?(m[0]=Ve,m[1]=Ye,m[2]=$e,m[3]=Ne,k.clearBufferuiv(k.COLOR,0,m)):(x[0]=Ve,x[1]=Ye,x[2]=$e,x[3]=Ne,k.clearBufferiv(k.COLOR,0,x))}else Y|=k.COLOR_BUFFER_BIT}H&&(Y|=k.DEPTH_BUFFER_BIT),Q&&(Y|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",v,!1),t.removeEventListener("webglcontextrestored",V,!1),t.removeEventListener("webglcontextcreationerror",O,!1),Ae.dispose(),pe.dispose(),De.dispose(),nt.dispose(),C.dispose(),ne.dispose(),ke.dispose(),qe.dispose(),ae.dispose(),Ge.dispose(),Ge.removeEventListener("sessionstart",et),Ge.removeEventListener("sessionend",Mt),ct.stop()};function v(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function V(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let b=He.autoReset,H=Fe.enabled,Q=Fe.autoUpdate,Y=Fe.needsUpdate,$=Fe.type;ot(),He.autoReset=b,Fe.enabled=H,Fe.autoUpdate=Q,Fe.needsUpdate=Y,Fe.type=$}function O(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function oe(b){let H=b.target;H.removeEventListener("dispose",oe),de(H)}function de(b){We(b),De.remove(b)}function We(b){let H=De.get(b).programs;H!==void 0&&(H.forEach(function(Q){ae.releaseProgram(Q)}),b.isShaderMaterial&&ae.releaseShaderCache(b))}this.renderBufferDirect=function(b,H,Q,Y,$,ge){H===null&&(H=me);let we=$.isMesh&&$.matrixWorld.determinant()<0,Ce=Tt(b,H,Q,Y,$);Ie.setMaterial(Y,we);let Ne=Q.index,Ve=1;if(Y.wireframe===!0){if(Ne=Z.getWireframeAttribute(Q),Ne===void 0)return;Ve=2}let Ye=Q.drawRange,$e=Q.attributes.position,xt=Ye.start*Ve,Pt=(Ye.start+Ye.count)*Ve;ge!==null&&(xt=Math.max(xt,ge.start*Ve),Pt=Math.min(Pt,(ge.start+ge.count)*Ve)),Ne!==null?(xt=Math.max(xt,0),Pt=Math.min(Pt,Ne.count)):$e!=null&&(xt=Math.max(xt,0),Pt=Math.min(Pt,$e.count));let Yt=Pt-xt;if(Yt<0||Yt===1/0)return;ke.setup($,Y,Ce,Q,Ne);let mn,I=Be;if(Ne!==null&&(mn=_.get(Ne),I=Te,I.setIndex(mn)),$.isMesh)Y.wireframe===!0?(Ie.setLineWidth(Y.wireframeLinewidth*Se()),I.setMode(k.LINES)):I.setMode(k.TRIANGLES);else if($.isLine){let K=Y.linewidth;K===void 0&&(K=1),Ie.setLineWidth(K*Se()),$.isLineSegments?I.setMode(k.LINES):$.isLineLoop?I.setMode(k.LINE_LOOP):I.setMode(k.LINE_STRIP)}else $.isPoints?I.setMode(k.POINTS):$.isSprite&&I.setMode(k.TRIANGLES);if($.isBatchedMesh)$._multiDrawInstances!==null?I.renderMultiDrawInstances($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount,$._multiDrawInstances):I.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else if($.isInstancedMesh)I.renderInstances(xt,Yt,$.count);else if(Q.isInstancedBufferGeometry){let K=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,ce=Math.min(Q.instanceCount,K);I.renderInstances(xt,Yt,ce)}else I.render(xt,Yt)};function je(b,H,Q){b.transparent===!0&&b.side===_n&&b.forceSinglePass===!1?(b.side=tn,b.needsUpdate=!0,Ei(b,H,Q),b.side=In,b.needsUpdate=!0,Ei(b,H,Q),b.side=_n):Ei(b,H,Q)}this.compile=function(b,H,Q=null){Q===null&&(Q=b),p=pe.get(Q),p.init(H),w.push(p),Q.traverseVisible(function($){$.isLight&&$.layers.test(H.layers)&&(p.pushLight($),$.castShadow&&p.pushShadow($))}),b!==Q&&b.traverseVisible(function($){$.isLight&&$.layers.test(H.layers)&&(p.pushLight($),$.castShadow&&p.pushShadow($))}),p.setupLights(M._useLegacyLights);let Y=new Set;return b.traverse(function($){let ge=$.material;if(ge)if(Array.isArray(ge))for(let we=0;we<ge.length;we++){let Ce=ge[we];je(Ce,Q,$),Y.add(Ce)}else je(ge,Q,$),Y.add(ge)}),w.pop(),p=null,Y},this.compileAsync=function(b,H,Q=null){let Y=this.compile(b,H,Q);return new Promise($=>{function ge(){if(Y.forEach(function(we){De.get(we).currentProgram.isReady()&&Y.delete(we)}),Y.size===0){$(b);return}setTimeout(ge,10)}ye.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let ht=null;function _t(b){ht&&ht(b)}function et(){ct.stop()}function Mt(){ct.start()}let ct=new xu;ct.setAnimationLoop(_t),typeof self<"u"&&ct.setContext(self),this.setAnimationLoop=function(b){ht=b,Ge.setAnimationLoop(b),b===null?ct.stop():ct.start()},Ge.addEventListener("sessionstart",et),Ge.addEventListener("sessionend",Mt),this.render=function(b,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),Ge.enabled===!0&&Ge.isPresenting===!0&&(Ge.cameraAutoUpdate===!0&&Ge.updateCamera(H),H=Ge.getCamera()),b.isScene===!0&&b.onBeforeRender(M,b,H,T),p=pe.get(b,w.length),p.init(H),w.push(p),q.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),re.setFromProjectionMatrix(q),X=this.localClippingEnabled,F=ue.init(this.clippingPlanes,X),g=Ae.get(b,f.length),g.init(),f.push(g),wn(b,H,0,M.sortObjects),g.finish(),M.sortObjects===!0&&g.sort(B,J);let Q=Ge.enabled===!1||Ge.isPresenting===!1||Ge.hasDepthSensing()===!1;Q&&he.addToRenderList(g,b),this.info.render.frame++,F===!0&&ue.beginShadows();let Y=p.state.shadowsArray;Fe.render(Y,b,H),F===!0&&ue.endShadows(),this.info.autoReset===!0&&this.info.reset();let $=g.opaque,ge=g.transmissive;if(p.setupLights(M._useLegacyLights),H.isArrayCamera){let we=H.cameras;if(ge.length>0)for(let Ce=0,Ne=we.length;Ce<Ne;Ce++){let Ve=we[Ce];En($,ge,b,Ve)}Q&&he.render(b);for(let Ce=0,Ne=we.length;Ce<Ne;Ce++){let Ve=we[Ce];qt(g,b,Ve,Ve.viewport)}}else ge.length>0&&En($,ge,b,H),Q&&he.render(b),qt(g,b,H);T!==null&&(Ee.updateMultisampleRenderTarget(T),Ee.updateRenderTargetMipmap(T)),b.isScene===!0&&b.onAfterRender(M,b,H),ke.resetDefaultState(),P=-1,S=null,w.pop(),w.length>0?(p=w[w.length-1],F===!0&&ue.setGlobalState(M.clippingPlanes,p.state.camera)):p=null,f.pop(),f.length>0?g=f[f.length-1]:g=null};function wn(b,H,Q,Y){if(b.visible===!1)return;if(b.layers.test(H.layers)){if(b.isGroup)Q=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(H);else if(b.isLight)p.pushLight(b),b.castShadow&&p.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||re.intersectsSprite(b)){Y&&j.setFromMatrixPosition(b.matrixWorld).applyMatrix4(q);let we=ne.update(b),Ce=b.material;Ce.visible&&g.push(b,we,Ce,Q,j.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||re.intersectsObject(b))){let we=ne.update(b),Ce=b.material;if(Y&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),j.copy(b.boundingSphere.center)):(we.boundingSphere===null&&we.computeBoundingSphere(),j.copy(we.boundingSphere.center)),j.applyMatrix4(b.matrixWorld).applyMatrix4(q)),Array.isArray(Ce)){let Ne=we.groups;for(let Ve=0,Ye=Ne.length;Ve<Ye;Ve++){let $e=Ne[Ve],xt=Ce[$e.materialIndex];xt&&xt.visible&&g.push(b,we,xt,Q,j.z,$e)}}else Ce.visible&&g.push(b,we,Ce,Q,j.z,null)}}let ge=b.children;for(let we=0,Ce=ge.length;we<Ce;we++)wn(ge[we],H,Q,Y)}function qt(b,H,Q,Y){let $=b.opaque,ge=b.transmissive,we=b.transparent;p.setupLightsView(Q),F===!0&&ue.setGlobalState(M.clippingPlanes,Q),Y&&Ie.viewport(y.copy(Y)),$.length>0&&fn($,H,Q),ge.length>0&&fn(ge,H,Q),we.length>0&&fn(we,H,Q),Ie.buffers.depth.setTest(!0),Ie.buffers.depth.setMask(!0),Ie.buffers.color.setMask(!0),Ie.setPolygonOffset(!1)}function En(b,H,Q,Y){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[Y.id]===void 0&&(p.state.transmissionRenderTarget[Y.id]=new Xn(1,1,{generateMipmaps:!0,type:ye.has("EXT_color_buffer_half_float")||ye.has("EXT_color_buffer_float")?js:ln,minFilter:Ft,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1}));let ge=p.state.transmissionRenderTarget[Y.id],we=Y.viewport||y;ge.setSize(we.z,we.w);let Ce=M.getRenderTarget();M.setRenderTarget(ge),M.getClearColor(D),G=M.getClearAlpha(),G<1&&M.setClearColor(16777215,.5),M.clear();let Ne=M.toneMapping;M.toneMapping=Rn;let Ve=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),p.setupLightsView(Y),F===!0&&ue.setGlobalState(M.clippingPlanes,Y),fn(b,Q,Y),Ee.updateMultisampleRenderTarget(ge),Ee.updateRenderTargetMipmap(ge),ye.has("WEBGL_multisampled_render_to_texture")===!1){let Ye=!1;for(let $e=0,xt=H.length;$e<xt;$e++){let Pt=H[$e],Yt=Pt.object,mn=Pt.geometry,I=Pt.material,K=Pt.group;if(I.side===_n&&Yt.layers.test(Y.layers)){let ce=I.side;I.side=tn,I.needsUpdate=!0,ri(Yt,Q,Y,mn,I,K),I.side=ce,I.needsUpdate=!0,Ye=!0}}Ye===!0&&(Ee.updateMultisampleRenderTarget(ge),Ee.updateRenderTargetMipmap(ge))}M.setRenderTarget(Ce),M.setClearColor(D,G),Ve!==void 0&&(Y.viewport=Ve),M.toneMapping=Ne}function fn(b,H,Q){let Y=H.isScene===!0?H.overrideMaterial:null;for(let $=0,ge=b.length;$<ge;$++){let we=b[$],Ce=we.object,Ne=we.geometry,Ve=Y===null?we.material:Y,Ye=we.group;Ce.layers.test(Q.layers)&&ri(Ce,H,Q,Ne,Ve,Ye)}}function ri(b,H,Q,Y,$,ge){b.onBeforeRender(M,H,Q,Y,$,ge),b.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),$.onBeforeRender(M,H,Q,Y,b,ge),$.transparent===!0&&$.side===_n&&$.forceSinglePass===!1?($.side=tn,$.needsUpdate=!0,M.renderBufferDirect(Q,H,Y,$,b,ge),$.side=In,$.needsUpdate=!0,M.renderBufferDirect(Q,H,Y,$,b,ge),$.side=_n):M.renderBufferDirect(Q,H,Y,$,b,ge),b.onAfterRender(M,H,Q,Y,$,ge)}function Ei(b,H,Q){H.isScene!==!0&&(H=me);let Y=De.get(b),$=p.state.lights,ge=p.state.shadowsArray,we=$.state.version,Ce=ae.getParameters(b,$.state,ge,H,Q),Ne=ae.getProgramCacheKey(Ce),Ve=Y.programs;Y.environment=b.isMeshStandardMaterial?H.environment:null,Y.fog=H.fog,Y.envMap=(b.isMeshStandardMaterial?C:nt).get(b.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&b.envMap===null?H.environmentRotation:b.envMapRotation,Ve===void 0&&(b.addEventListener("dispose",oe),Ve=new Map,Y.programs=Ve);let Ye=Ve.get(Ne);if(Ye!==void 0){if(Y.currentProgram===Ye&&Y.lightsStateVersion===we)return pn(b,Ce),Ye}else Ce.uniforms=ae.getUniforms(b),b.onBuild(Q,Ce,M),b.onBeforeCompile(Ce,M),Ye=ae.acquireProgram(Ce,Ne),Ve.set(Ne,Ye),Y.uniforms=Ce.uniforms;let $e=Y.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&($e.clippingPlanes=ue.uniform),pn(b,Ce),Y.needsLights=Ai(b),Y.lightsStateVersion=we,Y.needsLights&&($e.ambientLightColor.value=$.state.ambient,$e.lightProbe.value=$.state.probe,$e.directionalLights.value=$.state.directional,$e.directionalLightShadows.value=$.state.directionalShadow,$e.spotLights.value=$.state.spot,$e.spotLightShadows.value=$.state.spotShadow,$e.rectAreaLights.value=$.state.rectArea,$e.ltc_1.value=$.state.rectAreaLTC1,$e.ltc_2.value=$.state.rectAreaLTC2,$e.pointLights.value=$.state.point,$e.pointLightShadows.value=$.state.pointShadow,$e.hemisphereLights.value=$.state.hemi,$e.directionalShadowMap.value=$.state.directionalShadowMap,$e.directionalShadowMatrix.value=$.state.directionalShadowMatrix,$e.spotShadowMap.value=$.state.spotShadowMap,$e.spotLightMatrix.value=$.state.spotLightMatrix,$e.spotLightMap.value=$.state.spotLightMap,$e.pointShadowMap.value=$.state.pointShadowMap,$e.pointShadowMatrix.value=$.state.pointShadowMatrix),Y.currentProgram=Ye,Y.uniformsList=null,Ye}function mr(b){if(b.uniformsList===null){let H=b.currentProgram.getUniforms();b.uniformsList=tr.seqWithValue(H.seq,b.uniforms)}return b.uniformsList}function pn(b,H){let Q=De.get(b);Q.outputColorSpace=H.outputColorSpace,Q.batching=H.batching,Q.instancing=H.instancing,Q.instancingColor=H.instancingColor,Q.instancingMorph=H.instancingMorph,Q.skinning=H.skinning,Q.morphTargets=H.morphTargets,Q.morphNormals=H.morphNormals,Q.morphColors=H.morphColors,Q.morphTargetsCount=H.morphTargetsCount,Q.numClippingPlanes=H.numClippingPlanes,Q.numIntersection=H.numClipIntersection,Q.vertexAlphas=H.vertexAlphas,Q.vertexTangents=H.vertexTangents,Q.toneMapping=H.toneMapping}function Tt(b,H,Q,Y,$){H.isScene!==!0&&(H=me),Ee.resetTextureUnits();let ge=H.fog,we=Y.isMeshStandardMaterial?H.environment:null,Ce=T===null?M.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:ii,Ne=(Y.isMeshStandardMaterial?C:nt).get(Y.envMap||we),Ve=Y.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,Ye=!!Q.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),$e=!!Q.morphAttributes.position,xt=!!Q.morphAttributes.normal,Pt=!!Q.morphAttributes.color,Yt=Rn;Y.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Yt=M.toneMapping);let mn=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,I=mn!==void 0?mn.length:0,K=De.get(Y),ce=p.state.lights;if(F===!0&&(X===!0||b!==S)){let tt=b===S&&Y.id===P;ue.setState(Y,b,tt)}let le=!1;Y.version===K.__version?(K.needsLights&&K.lightsStateVersion!==ce.state.version||K.outputColorSpace!==Ce||$.isBatchedMesh&&K.batching===!1||!$.isBatchedMesh&&K.batching===!0||$.isInstancedMesh&&K.instancing===!1||!$.isInstancedMesh&&K.instancing===!0||$.isSkinnedMesh&&K.skinning===!1||!$.isSkinnedMesh&&K.skinning===!0||$.isInstancedMesh&&K.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&K.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&K.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&K.instancingMorph===!1&&$.morphTexture!==null||K.envMap!==Ne||Y.fog===!0&&K.fog!==ge||K.numClippingPlanes!==void 0&&(K.numClippingPlanes!==ue.numPlanes||K.numIntersection!==ue.numIntersection)||K.vertexAlphas!==Ve||K.vertexTangents!==Ye||K.morphTargets!==$e||K.morphNormals!==xt||K.morphColors!==Pt||K.toneMapping!==Yt||K.morphTargetsCount!==I)&&(le=!0):(le=!0,K.__version=Y.version);let Re=K.currentProgram;le===!0&&(Re=Ei(Y,H,$));let _e=!1,ze=!1,Le=!1,Xe=Re.getUniforms(),Me=K.uniforms;if(Ie.useProgram(Re.program)&&(_e=!0,ze=!0,Le=!0),Y.id!==P&&(P=Y.id,ze=!0),_e||S!==b){Xe.setValue(k,"projectionMatrix",b.projectionMatrix),Xe.setValue(k,"viewMatrix",b.matrixWorldInverse);let tt=Xe.map.cameraPosition;tt!==void 0&&tt.setValue(k,j.setFromMatrixPosition(b.matrixWorld)),Pe.logarithmicDepthBuffer&&Xe.setValue(k,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&Xe.setValue(k,"isOrthographic",b.isOrthographicCamera===!0),S!==b&&(S=b,ze=!0,Le=!0)}if($.isSkinnedMesh){Xe.setOptional(k,$,"bindMatrix"),Xe.setOptional(k,$,"bindMatrixInverse");let tt=$.skeleton;tt&&(tt.boneTexture===null&&tt.computeBoneTexture(),Xe.setValue(k,"boneTexture",tt.boneTexture,Ee))}$.isBatchedMesh&&(Xe.setOptional(k,$,"batchingTexture"),Xe.setValue(k,"batchingTexture",$._matricesTexture,Ee));let at=Q.morphAttributes;if((at.position!==void 0||at.normal!==void 0||at.color!==void 0)&&be.update($,Q,Re),(ze||K.receiveShadow!==$.receiveShadow)&&(K.receiveShadow=$.receiveShadow,Xe.setValue(k,"receiveShadow",$.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(Me.envMap.value=Ne,Me.flipEnvMap.value=Ne.isCubeTexture&&Ne.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&H.environment!==null&&(Me.envMapIntensity.value=H.environmentIntensity),ze&&(Xe.setValue(k,"toneMappingExposure",M.toneMappingExposure),K.needsLights&&Ti(Me,Le),ge&&Y.fog===!0&&se.refreshFogUniforms(Me,ge),se.refreshMaterialUniforms(Me,Y,z,U,p.state.transmissionRenderTarget[b.id]),tr.upload(k,mr(K),Me,Ee)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(tr.upload(k,mr(K),Me,Ee),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&Xe.setValue(k,"center",$.center),Xe.setValue(k,"modelViewMatrix",$.modelViewMatrix),Xe.setValue(k,"normalMatrix",$.normalMatrix),Xe.setValue(k,"modelMatrix",$.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){let tt=Y.uniformsGroups;for(let dt=0,ft=tt.length;dt<ft;dt++){let Bt=tt[dt];qe.update(Bt,Re),qe.bind(Bt,Re)}}return Re}function Ti(b,H){b.ambientLightColor.needsUpdate=H,b.lightProbe.needsUpdate=H,b.directionalLights.needsUpdate=H,b.directionalLightShadows.needsUpdate=H,b.pointLights.needsUpdate=H,b.pointLightShadows.needsUpdate=H,b.spotLights.needsUpdate=H,b.spotLightShadows.needsUpdate=H,b.rectAreaLights.needsUpdate=H,b.hemisphereLights.needsUpdate=H}function Ai(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(b,H,Q){De.get(b.texture).__webglTexture=H,De.get(b.depthTexture).__webglTexture=Q;let Y=De.get(b);Y.__hasExternalTextures=!0,Y.__autoAllocateDepthBuffer=Q===void 0,Y.__autoAllocateDepthBuffer||ye.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Y.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,H){let Q=De.get(b);Q.__webglFramebuffer=H,Q.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(b,H=0,Q=0){T=b,N=H,A=Q;let Y=!0,$=null,ge=!1,we=!1;if(b){let Ne=De.get(b);Ne.__useDefaultFramebuffer!==void 0?(Ie.bindFramebuffer(k.FRAMEBUFFER,null),Y=!1):Ne.__webglFramebuffer===void 0?Ee.setupRenderTarget(b):Ne.__hasExternalTextures&&Ee.rebindTextures(b,De.get(b.texture).__webglTexture,De.get(b.depthTexture).__webglTexture);let Ve=b.texture;(Ve.isData3DTexture||Ve.isDataArrayTexture||Ve.isCompressedArrayTexture)&&(we=!0);let Ye=De.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ye[H])?$=Ye[H][Q]:$=Ye[H],ge=!0):b.samples>0&&Ee.useMultisampledRTT(b)===!1?$=De.get(b).__webglMultisampledFramebuffer:Array.isArray(Ye)?$=Ye[Q]:$=Ye,y.copy(b.viewport),L.copy(b.scissor),W=b.scissorTest}else y.copy(te).multiplyScalar(z).floor(),L.copy(ie).multiplyScalar(z).floor(),W=xe;if(Ie.bindFramebuffer(k.FRAMEBUFFER,$)&&Y&&Ie.drawBuffers(b,$),Ie.viewport(y),Ie.scissor(L),Ie.setScissorTest(W),ge){let Ne=De.get(b.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+H,Ne.__webglTexture,Q)}else if(we){let Ne=De.get(b.texture),Ve=H||0;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ne.__webglTexture,Q||0,Ve)}P=-1},this.readRenderTargetPixels=function(b,H,Q,Y,$,ge,we){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=De.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&we!==void 0&&(Ce=Ce[we]),Ce){Ie.bindFramebuffer(k.FRAMEBUFFER,Ce);try{let Ne=b.texture,Ve=Ne.format,Ye=Ne.type;if(!Pe.textureFormatReadable(Ve)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Pe.textureTypeReadable(Ye)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=b.width-Y&&Q>=0&&Q<=b.height-$&&k.readPixels(H,Q,Y,$,fe.convert(Ve),fe.convert(Ye),ge)}finally{let Ne=T!==null?De.get(T).__webglFramebuffer:null;Ie.bindFramebuffer(k.FRAMEBUFFER,Ne)}}},this.copyFramebufferToTexture=function(b,H,Q=0){let Y=Math.pow(2,-Q),$=Math.floor(H.image.width*Y),ge=Math.floor(H.image.height*Y);Ee.setTexture2D(H,0),k.copyTexSubImage2D(k.TEXTURE_2D,Q,0,0,b.x,b.y,$,ge),Ie.unbindTexture()},this.copyTextureToTexture=function(b,H,Q,Y=0){let $=H.image.width,ge=H.image.height,we=fe.convert(Q.format),Ce=fe.convert(Q.type);Ee.setTexture2D(Q,0),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,Q.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Q.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,Q.unpackAlignment),H.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,Y,b.x,b.y,$,ge,we,Ce,H.image.data):H.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,Y,b.x,b.y,H.mipmaps[0].width,H.mipmaps[0].height,we,H.mipmaps[0].data):k.texSubImage2D(k.TEXTURE_2D,Y,b.x,b.y,we,Ce,H.image),Y===0&&Q.generateMipmaps&&k.generateMipmap(k.TEXTURE_2D),Ie.unbindTexture()},this.copyTextureToTexture3D=function(b,H,Q,Y,$=0){let ge=b.max.x-b.min.x,we=b.max.y-b.min.y,Ce=b.max.z-b.min.z,Ne=fe.convert(Y.format),Ve=fe.convert(Y.type),Ye;if(Y.isData3DTexture)Ee.setTexture3D(Y,0),Ye=k.TEXTURE_3D;else if(Y.isDataArrayTexture||Y.isCompressedArrayTexture)Ee.setTexture2DArray(Y,0),Ye=k.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,Y.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,Y.unpackAlignment);let $e=k.getParameter(k.UNPACK_ROW_LENGTH),xt=k.getParameter(k.UNPACK_IMAGE_HEIGHT),Pt=k.getParameter(k.UNPACK_SKIP_PIXELS),Yt=k.getParameter(k.UNPACK_SKIP_ROWS),mn=k.getParameter(k.UNPACK_SKIP_IMAGES),I=Q.isCompressedTexture?Q.mipmaps[$]:Q.image;k.pixelStorei(k.UNPACK_ROW_LENGTH,I.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,I.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,b.min.x),k.pixelStorei(k.UNPACK_SKIP_ROWS,b.min.y),k.pixelStorei(k.UNPACK_SKIP_IMAGES,b.min.z),Q.isDataTexture||Q.isData3DTexture?k.texSubImage3D(Ye,$,H.x,H.y,H.z,ge,we,Ce,Ne,Ve,I.data):Y.isCompressedArrayTexture?k.compressedTexSubImage3D(Ye,$,H.x,H.y,H.z,ge,we,Ce,Ne,I.data):k.texSubImage3D(Ye,$,H.x,H.y,H.z,ge,we,Ce,Ne,Ve,I),k.pixelStorei(k.UNPACK_ROW_LENGTH,$e),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,xt),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Pt),k.pixelStorei(k.UNPACK_SKIP_ROWS,Yt),k.pixelStorei(k.UNPACK_SKIP_IMAGES,mn),$===0&&Y.generateMipmaps&&k.generateMipmap(Ye),Ie.unbindTexture()},this.initTexture=function(b){b.isCubeTexture?Ee.setTextureCube(b,0):b.isData3DTexture?Ee.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?Ee.setTexture2DArray(b,0):Ee.setTexture2D(b,0),Ie.unbindTexture()},this.resetState=function(){N=0,A=0,T=null,Ie.reset(),ke.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===Da?"display-p3":"srgb",t.unpackColorSpace=ut.workingColorSpace===Js?"display-p3":"srgb"}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}};var Or=class extends Xt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Dn,this.environmentIntensity=1,this.environmentRotation=new Dn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var ni=class extends Kt{constructor(e=null,t=1,i=1,r,s,o,a,c,l=vt,u=vt,d,h){super(null,o,a,c,l,u,r,s,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var vi=class extends ei{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Os=new R,Bs=new R,Zc=new Ke,Tr=new gi,xs=new sr,qo=new R,Kc=new R,zs=class extends Xt{constructor(e=new Ot,t=new vi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let r=1,s=t.count;r<s;r++)Os.fromBufferAttribute(t,r-1),Bs.fromBufferAttribute(t,r),i[r]=i[r-1],i[r]+=Os.distanceTo(Bs);e.setAttribute("lineDistance",new yt(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,r=this.matrixWorld,s=e.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),xs.copy(i.boundingSphere),xs.applyMatrix4(r),xs.radius+=s,e.ray.intersectsSphere(xs)===!1)return;Zc.copy(r).invert(),Tr.copy(e.ray).applyMatrix4(Zc);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=i.index,h=i.attributes.position;if(u!==null){let m=Math.max(0,o.start),x=Math.min(u.count,o.start+o.count);for(let g=m,p=x-1;g<p;g+=l){let f=u.getX(g),w=u.getX(g+1),M=vs(this,e,Tr,c,f,w);M&&t.push(M)}if(this.isLineLoop){let g=u.getX(x-1),p=u.getX(m),f=vs(this,e,Tr,c,g,p);f&&t.push(f)}}else{let m=Math.max(0,o.start),x=Math.min(h.count,o.start+o.count);for(let g=m,p=x-1;g<p;g+=l){let f=vs(this,e,Tr,c,g,g+1);f&&t.push(f)}if(this.isLineLoop){let g=vs(this,e,Tr,c,x-1,m);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function vs(n,e,t,i,r,s){let o=n.geometry.attributes.position;if(Os.fromBufferAttribute(o,r),Bs.fromBufferAttribute(o,s),t.distanceSqToSegment(Os,Bs,qo,Kc)>i)return;qo.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(qo);if(!(c<e.near||c>e.far))return{distance:c,point:Kc.clone().applyMatrix4(n.matrixWorld),index:r,face:null,faceIndex:null,object:n}}var jc=new R,Jc=new R,Br=class extends zs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let r=0,s=t.count;r<s;r+=2)jc.fromBufferAttribute(t,r),Jc.fromBufferAttribute(t,r+1),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+jc.distanceTo(Jc);e.setAttribute("lineDistance",new yt(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ks=class extends Kt{constructor(e,t,i,r,s,o,a,c,l){super(e,t,i,r,s,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ga=class n extends Ot{constructor(e=1,t=1,i=1,r=32,s=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:c};let l=this;r=Math.floor(r),s=Math.floor(s);let u=[],d=[],h=[],m=[],x=0,g=[],p=i/2,f=0;w(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(u),this.setAttribute("position",new yt(d,3)),this.setAttribute("normal",new yt(h,3)),this.setAttribute("uv",new yt(m,2));function w(){let E=new R,N=new R,A=0,T=(t-e)/i;for(let P=0;P<=s;P++){let S=[],y=P/s,L=y*(t-e)+e;for(let W=0;W<=r;W++){let D=W/r,G=D*c+a,ee=Math.sin(G),U=Math.cos(G);N.x=L*ee,N.y=-y*i+p,N.z=L*U,d.push(N.x,N.y,N.z),E.set(ee,T,U).normalize(),h.push(E.x,E.y,E.z),m.push(D,1-y),S.push(x++)}g.push(S)}for(let P=0;P<r;P++)for(let S=0;S<s;S++){let y=g[S][P],L=g[S+1][P],W=g[S+1][P+1],D=g[S][P+1];u.push(y,L,D),u.push(L,W,D),A+=6}l.addGroup(f,A,0),f+=A}function M(E){let N=x,A=new Ue,T=new R,P=0,S=E===!0?e:t,y=E===!0?1:-1;for(let W=1;W<=r;W++)d.push(0,p*y,0),h.push(0,y,0),m.push(.5,.5),x++;let L=x;for(let W=0;W<=r;W++){let G=W/r*c+a,ee=Math.cos(G),U=Math.sin(G);T.x=S*U,T.y=p*y,T.z=S*ee,d.push(T.x,T.y,T.z),h.push(0,y,0),A.x=ee*.5+.5,A.y=U*.5*y+.5,m.push(A.x,A.y),x++}for(let W=0;W<r;W++){let D=N+W,G=L+W;E===!0?u.push(G,G+1,D):u.push(G+1,G,D),P+=3}l.addGroup(f,P,E===!0?1:2),f+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Vs=class extends ei{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Ze(16777215),this.specular=new Ze(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=du,this.normalScale=new Ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Dn,this.combine=La,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function ys(n,e,t){return!n||!t&&n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function x1(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var lr=class{constructor(e,t,i,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,r=t[i],s=t[i-1];n:{e:{let o;t:{i:if(!(e<r)){for(let a=i+2;;){if(r===void 0){if(e<s)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(s=r,r=t[++i],e<r)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(i=2,s=a);for(let c=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(r=s,s=t[--i-1],e>=s)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(r=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,r)}return this.interpolate_(i,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=i[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},xa=class extends lr{constructor(e,t,i,r){super(e,t,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ic,endingEnd:ic}}intervalChanged_(e,t,i){let r=this.parameterPositions,s=e-2,o=e+1,a=r[s],c=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case rc:s=e,a=2*t-i;break;case sc:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=i}if(c===void 0)switch(this.getSettings_().endingEnd){case rc:o=e,c=2*i-t;break;case sc:o=1,c=i+r[1]-r[0];break;default:o=e-1,c=t}let l=(i-t)*.5,u=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-i),this._offsetPrev=s*u,this._offsetNext=o*u}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,m=this._weightNext,x=(i-t)/(r-t),g=x*x,p=g*x,f=-h*p+2*h*g-h*x,w=(1+h)*p+(-1.5-2*h)*g+(-.5+h)*x+1,M=(-1-m)*p+(1.5+m)*g+.5*x,E=m*p-m*g;for(let N=0;N!==a;++N)s[N]=f*o[u+N]+w*o[l+N]+M*o[c+N]+E*o[d+N];return s}},va=class extends lr{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=(i-t)/(r-t),d=1-u;for(let h=0;h!==a;++h)s[h]=o[l+h]*d+o[c+h]*u;return s}},ya=class extends lr{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Sn=class{constructor(e,t,i,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ys(t,this.TimeBufferType),this.values=ys(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:ys(e.times,Array),values:ys(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(i.interpolation=r)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new ya(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new va(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xa(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ss:t=this.InterpolantFactoryMethodDiscrete;break;case bs:t=this.InterpolantFactoryMethodLinear;break;case Mo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ss;case this.InterpolantFactoryMethodLinear:return bs;case this.InterpolantFactoryMethodSmooth:return Mo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]*=e}return this}trim(e,t){let i=this.times,r=i.length,s=0,o=r-1;for(;s!==r&&i[s]<e;)++s;for(;o!==-1&&i[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=i.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,r=this.values,s=i.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let c=i[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(r!==void 0&&x1(r))for(let a=0,c=r.length;a!==c;++a){let l=r[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===Mo,s=e.length-1,o=1;for(let a=1;a<s;++a){let c=!1,l=e[a],u=e[a+1];if(l!==u&&(a!==1||l!==e[0]))if(r)c=!0;else{let d=a*i,h=d-i,m=d+i;for(let x=0;x!==i;++x){let g=t[d+x];if(g!==t[h+x]||g!==t[m+x]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let d=a*i,h=o*i;for(let m=0;m!==i;++m)t[h+m]=t[d+m]}++o}}if(s>0){e[o]=e[s];for(let a=s*i,c=o*i,l=0;l!==i;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,r=new i(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};Sn.prototype.TimeBufferType=Float32Array;Sn.prototype.ValueBufferType=Float32Array;Sn.prototype.DefaultInterpolation=bs;var yi=class extends Sn{};yi.prototype.ValueTypeName="bool";yi.prototype.ValueBufferType=Array;yi.prototype.DefaultInterpolation=Ss;yi.prototype.InterpolantFactoryMethodLinear=void 0;yi.prototype.InterpolantFactoryMethodSmooth=void 0;var _a=class extends Sn{};_a.prototype.ValueTypeName="color";var Ma=class extends Sn{};Ma.prototype.ValueTypeName="number";var Sa=class extends lr{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(i-t)/(r-t),l=e*a;for(let u=l+a;l!==u;l+=4)Mn.slerpFlat(s,0,o,l-a,o,l,c);return s}},zr=class extends Sn{InterpolantFactoryMethodLinear(e){return new Sa(this.times,this.values,this.getValueSize(),e)}};zr.prototype.ValueTypeName="quaternion";zr.prototype.DefaultInterpolation=bs;zr.prototype.InterpolantFactoryMethodSmooth=void 0;var _i=class extends Sn{};_i.prototype.ValueTypeName="string";_i.prototype.ValueBufferType=Array;_i.prototype.DefaultInterpolation=Ss;_i.prototype.InterpolantFactoryMethodLinear=void 0;_i.prototype.InterpolantFactoryMethodSmooth=void 0;var ba=class extends Sn{};ba.prototype.ValueTypeName="vector";var Hs={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},wa=class{constructor(e,t,i){let r=this,s=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.itemStart=function(u){a++,s===!1&&r.onStart!==void 0&&r.onStart(u,o,a),s=!0},this.itemEnd=function(u){o++,r.onProgress!==void 0&&r.onProgress(u,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(u){r.onError!==void 0&&r.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,d){return l.push(u,d),this},this.removeHandler=function(u){let d=l.indexOf(u);return d!==-1&&l.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=l.length;d<h;d+=2){let m=l[d],x=l[d+1];if(m.global&&(m.lastIndex=0),m.test(u))return x}return null}}},v1=new wa,Mi=class{constructor(e){this.manager=e!==void 0?e:v1,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(r,s){i.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Mi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Hn={},Ea=class extends Error{constructor(e,t){super(e),this.response=t}},Ta=class extends Mi{constructor(e){super(e)}load(e,t,i,r){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=Hs.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Hn[e]!==void 0){Hn[e].push({onLoad:t,onProgress:i,onError:r});return}Hn[e]=[],Hn[e].push({onLoad:t,onProgress:i,onError:r});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let u=Hn[e],d=l.body.getReader(),h=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),m=h?parseInt(h):0,x=m!==0,g=0,p=new ReadableStream({start(f){w();function w(){d.read().then(({done:M,value:E})=>{if(M)f.close();else{g+=E.byteLength;let N=new ProgressEvent("progress",{lengthComputable:x,loaded:g,total:m});for(let A=0,T=u.length;A<T;A++){let P=u[A];P.onProgress&&P.onProgress(N)}f.enqueue(E),w()}})}}});return new Response(p)}else throw new Ea(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return l.json();default:if(a===void 0)return l.text();{let d=/charset="?([^;"\s]*)"?/i.exec(a),h=d&&d[1]?d[1].toLowerCase():void 0,m=new TextDecoder(h);return l.arrayBuffer().then(x=>m.decode(x))}}}).then(l=>{Hs.add(e,l);let u=Hn[e];delete Hn[e];for(let d=0,h=u.length;d<h;d++){let m=u[d];m.onLoad&&m.onLoad(l)}}).catch(l=>{let u=Hn[e];if(u===void 0)throw this.manager.itemError(e),l;delete Hn[e];for(let d=0,h=u.length;d<h;d++){let m=u[d];m.onError&&m.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var Aa=class extends Mi{constructor(e){super(e)}load(e,t,i,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,o=Hs.get(e);if(o!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0),o;let a=Dr("img");function c(){u(),Hs.add(e,this),t&&t(this),s.manager.itemEnd(e)}function l(d){u(),r&&r(d),s.manager.itemError(e),s.manager.itemEnd(e)}function u(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),s.manager.itemStart(e),a.src=e,a}};var Gs=class extends Mi{constructor(e){super(e)}load(e,t,i,r){let s=this,o=new ni,a=new Ta(this.manager);return a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(s.withCredentials),a.load(e,function(c){let l;try{l=s.parse(c)}catch(u){if(r!==void 0)r(u);else{console.error(u);return}}l.image!==void 0?o.image=l.image:l.data!==void 0&&(o.image.width=l.width,o.image.height=l.height,o.image.data=l.data),o.wrapS=l.wrapS!==void 0?l.wrapS:en,o.wrapT=l.wrapT!==void 0?l.wrapT:en,o.magFilter=l.magFilter!==void 0?l.magFilter:bt,o.minFilter=l.minFilter!==void 0?l.minFilter:bt,o.anisotropy=l.anisotropy!==void 0?l.anisotropy:1,l.colorSpace!==void 0&&(o.colorSpace=l.colorSpace),l.flipY!==void 0&&(o.flipY=l.flipY),l.format!==void 0&&(o.format=l.format),l.type!==void 0&&(o.type=l.type),l.mipmaps!==void 0&&(o.mipmaps=l.mipmaps,o.minFilter=Ft),l.mipmapCount===1&&(o.minFilter=bt),l.generateMipmaps!==void 0&&(o.generateMipmaps=l.generateMipmaps),o.needsUpdate=!0,t&&t(o,l)},i,r),o}},cr=class extends Mi{constructor(e){super(e)}load(e,t,i,r){let s=new Kt,o=new Aa(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){s.image=a,s.needsUpdate=!0,t!==void 0&&t(s)},i,r),s}},Ws=class extends Xt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}};var Yo=new Ke,Qc=new R,eu=new R,Ca=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ue(512,512),this.map=null,this.mapPass=null,this.matrix=new Ke,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fr,this._frameExtents=new Ue(1,1),this._viewportCount=1,this._viewports=[new st(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Qc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Qc),eu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(eu),t.updateMatrixWorld(),Yo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Yo),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Yo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Ra=class extends Ca{constructor(){super(new xi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Xs=class extends Ws{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.target=new Xt,this.shadow=new Ra}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},qs=class extends Ws{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var Fa="\\[\\]\\.:\\/",y1=new RegExp("["+Fa+"]","g"),Oa="[^"+Fa+"]",_1="[^"+Fa.replace("\\.","")+"]",M1=/((?:WC+[\/:])*)/.source.replace("WC",Oa),S1=/(WCOD+)?/.source.replace("WCOD",_1),b1=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Oa),w1=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Oa),E1=new RegExp("^"+M1+S1+b1+w1+"$"),T1=["material","materials","bones","map"],Ia=class{constructor(e,t,i){let r=i||mt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=i.length;r!==s;++r)i[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},mt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(y1,"")}static parseTrackName(e){let t=E1.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=i.nodeName.substring(r+1);T1.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let c=i(a.children);if(c)return c}return null},r=i(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)e[t++]=i[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[r];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};mt.Composite=Ia;mt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};mt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};mt.prototype.GetterByBindingType=[mt.prototype._getValue_direct,mt.prototype._getValue_array,mt.prototype._getValue_arrayElement,mt.prototype._getValue_toArray];mt.prototype.SetterByBindingTypeAndVersioning=[[mt.prototype._setValue_direct,mt.prototype._setValue_direct_setNeedsUpdate,mt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_array,mt.prototype._setValue_array_setNeedsUpdate,mt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_arrayElement,mt.prototype._setValue_arrayElement_setNeedsUpdate,mt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_fromArray,mt.prototype._setValue_fromArray_setNeedsUpdate,mt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ky=new Float32Array(1);var tu=new Ke,Ys=class{constructor(e,t,i=0,r=1/0){this.ray=new gi(e,t),this.near=i,this.far=r,this.camera=null,this.layers=new Nr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return tu.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(tu),this}intersectObject(e,t=!0,i=[]){return Pa(e,this,i,t),i.sort(nu),i}intersectObjects(e,t=!0,i=[]){for(let r=0,s=e.length;r<s;r++)Pa(e[r],this,i,t);return i.sort(nu),i}};function nu(n,e){return n.distance-e.distance}function Pa(n,e,t,i){if(n.layers.test(e.layers)&&n.raycast(e,t),i===!0){let r=n.children;for(let s=0,o=r.length;s<o;s++)Pa(r[s],e,t,!0)}}var kr=class{constructor(e=1,t=0,i=0){return this.radius=e,this.phi=t,this.theta=i,this}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(Ht(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Si=class extends Br{constructor(e,t=16776960){let i=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),r=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],s=new Ot;s.setIndex(new Ut(i,1)),s.setAttribute("position",new yt(r,3)),super(s,new vi({color:t,toneMapped:!1})),this.box=e,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(e){let t=this.box;t.isEmpty()||(t.getCenter(this.position),t.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(e))}dispose(){this.geometry.dispose(),this.material.dispose()}};var iu=new R,_s,$o,$s=class extends Xt{constructor(e=new R(0,0,1),t=new R(0,0,0),i=1,r=16776960,s=i*.2,o=s*.2){super(),this.type="ArrowHelper",_s===void 0&&(_s=new Ot,_s.setAttribute("position",new yt([0,0,0,0,1,0],3)),$o=new ga(0,.5,1,5,1),$o.translate(0,-.5,0)),this.position.copy(t),this.line=new zs(_s,new vi({color:r,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new Nt($o,new ti({color:r,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(e),this.setLength(i,s,o)}setDirection(e){if(e.y>.99999)this.quaternion.set(0,0,0,1);else if(e.y<-.99999)this.quaternion.set(1,0,0,0);else{iu.set(e.z,0,-e.x).normalize();let t=Math.acos(e.y);this.quaternion.setFromAxisAngle(iu,t)}}setLength(e,t=e*.2,i=t*.2){this.line.scale.set(1,Math.max(1e-4,e-t),1),this.line.updateMatrix(),this.cone.scale.set(i,t,i),this.cone.position.y=e,this.cone.updateMatrix()}setColor(e){this.line.material.color.set(e),this.cone.material.color.set(e)}copy(e){return super.copy(e,!1),this.line.copy(e.line),this.cone.copy(e.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"164"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="164");var A1="starMadeVertex",C1="ivert",R1=1<<20,I1=2,P1={front:0,back:0,top:0,bottom:0,right:0,left:0},L1=["front","back","top","bottom","right","left"],Ct=0,gt=1,it=2,rt=3,St=4,wt=5,wi=[[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[1,0,0],[-1,0,0]],D1=n=>n===Ct?[[1,1,1],[-1,1,1],[-1,-1,1],[1,-1,1]]:n===gt?[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]:n===it?[[1,1,-1],[-1,1,-1],[-1,1,1],[1,1,1]]:n===rt?[[1,-1,1],[-1,-1,1],[-1,-1,-1],[1,-1,-1]]:n===St?[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]:[[-1,1,1],[-1,1,-1],[-1,-1,-1],[-1,-1,1]],N1=[[3,1,0,2],[2,0,1,3],[1,0,2,3],[3,2,0,1],[2,0,1,3],[3,1,0,2]],U1=[[[2,0,1,3],[1,3,2,0],[1,3,2,0],[1,3,2,0],[1,3,2,0],[2,0,1,3]],[[2,0,1,3],[1,3,2,0],[2,0,1,3],[2,0,1,3],[1,3,2,0],[2,0,1,3]],[[3,2,0,1],[3,2,0,1],[3,2,0,1],[3,2,0,1],[2,0,1,3],[2,0,1,3]],[[0,1,3,2],[0,1,3,2],[0,1,3,2],[0,1,3,2],[2,0,1,3],[2,0,1,3]],[[2,0,1,3],[1,3,2,0],[3,2,0,1],[0,1,3,2],[1,3,2,0],[2,0,1,3]],[[2,0,1,3],[1,3,2,0],[0,1,3,2],[3,2,0,1],[1,3,2,0],[2,0,1,3]]],F1=[[[2,0,1,3],[1,3,2,0],[1,3,2,0],[2,0,1,3],[0,1,3,2],[0,1,3,2]],[[2,0,1,3],[1,3,2,0],[2,0,1,3],[1,3,2,0],[3,2,0,1],[3,2,0,1]],[[2,0,1,3],[1,3,2,0],[1,3,2,0],[1,3,2,0],[1,3,2,0],[2,0,1,3]],[[1,3,2,0],[2,0,1,3],[1,3,2,0],[1,3,2,0],[2,0,1,3],[1,3,2,0]],[[3,2,0,1],[3,2,0,1],[3,2,0,1],[3,2,0,1],[1,3,2,0],[2,0,1,3]],[[0,1,3,2],[0,1,3,2],[0,1,3,2],[0,1,3,2],[1,3,2,0],[2,0,1,3]]],O1=[[[2,0,1,3],[3,1,0,2],[3,1,0,2],[2,0,1,3],[1,3,2,0],[0,2,3,1]],[[2,0,1,3],[1,3,2,0],[2,0,1,3],[2,0,1,3],[1,3,2,0],[2,0,1,3]],[[3,2,0,1],[3,2,0,1],[3,2,0,1],[3,2,0,1],[2,0,1,3],[2,0,1,3]],[[0,1,3,2],[0,1,3,2],[0,1,3,2],[0,1,3,2],[2,0,1,3],[2,0,1,3]],[[2,0,1,3],[1,3,2,0],[3,2,0,1],[0,1,3,2],[1,3,2,0],[2,0,1,3]],[[2,0,1,3],[1,3,2,0],[0,1,3,2],[3,2,0,1],[1,3,2,0],[2,0,1,3]]],B1=[[2,4,0],[2,4,0],[4,0,2],[4,0,2],[0,4,2],[0,4,2]],z1=[[0,1,2,3],[0,1,3,2],[0,2,1,3],[0,2,3,1],[0,3,2,1],[0,3,1,2],[1,0,2,3],[1,0,3,2],[1,2,0,3],[1,2,3,0],[1,3,2,0],[1,3,0,2],[2,1,0,3],[2,1,3,0],[2,0,1,3],[2,0,3,1],[2,3,0,1],[2,3,1,0],[3,1,2,0],[3,1,0,2],[3,2,1,0],[3,2,0,1],[3,0,2,1],[3,0,1,2]],k1=[[14,4,10,10,9,14],[14,9,1,10,10,10],[9,10,14,10,10,23],[23,10,21,10,6,14],[14,3,10,10,10,12],[14,4,10,1,8,14],[7,10,10,14,18,14],[12,10,10,21,10,6],[14,0,4,10,10,14],[14,10,10,18,0,14],[14,1,10,11,10,14],[14,10,9,10,10,19]],V1=[[2,10,4,10,11,14],[2,10,0,10,10,23],[14,11,0,10,10,2],[14,11,0,10,9,14],[14,18,10,0,10,12],[14,18,10,3,18,14],[15,10,10,2,4,14],[15,10,10,4,10,15],[0,10,10,2,4,14],[2,10,9,14,4,14],[6,10,15,14,10,23],[0,10,14,23,10,23],[14,0,18,10,9,14],[14,0,18,10,10,12],[14,1,10,11,10,12],[14,0,10,9,9,14],[23,10,21,23,0,14],[14,18,19,13,0,19],[14,4,11,1,2,14],[2,10,8,14,1,14],[14,8,5,10,10,10],[12,6,9,21,19,11],[15,10,10,22,10,0],[14,9,1,9,10,6]],H1=[[6,2,10,3,17,1],[0,0,3,10,21,6],[3,10,0,0,10,3],[10,3,2,13,3,10],[6,21,6,21,0,0],[1,17,1,17,0,0]],G1=[[1,1,2,3,4996,4997,4993,4993,8,8,8,8,12,13,14,15,5584,5585,5588,5588,20,20,22,23],[4806,4806,4802,4803,4,5,6,4,8,8,8,8,12,13,14,15,5584,5585,5574,5574,23,21,22,23],[4807,4807,4802,4803,4,5,7,7,8,8,8,8,12,13,14,15,16,17,18,18,5778,5767,5782,5783],[0,2,2,3,4996,4997,4992,4992,8,8,8,8,12,13,14,15,16,17,17,19,9811,9811,9814,9815],[0,1,2,2,6530,6530,6534,6535,8,9,10,11,12,12,12,12,7127,7127,7122,7123,20,21,21,23],[6336,6337,6341,6341,5,5,6,7,8,9,10,11,12,12,12,12,7126,7126,7122,7123,20,21,22,22],[6336,6337,6340,6340,4,6,6,7,8,9,10,11,12,12,12,12,19,17,18,19,7316,7317,7313,7313],[0,1,3,3,6531,6531,6534,6535,8,9,10,11,12,12,12,12,16,16,18,19,7316,7317,7312,7312],[0,0,0,0,4,5,6,7,8,9,10,8,6346,6350,6350,6351,7892,7889,7890,7892,20,21,22,20],[0,0,0,0,4,5,6,7,8,9,9,11,2315,2315,2318,2319,19,17,18,19,2707,2709,2710,2707],[0,0,0,0,4,5,6,7,2120,2121,2124,2124,12,12,14,15,16,17,18,18,2704,2709,2710,2704],[0,0,0,0,4,5,6,7,2120,2121,2125,2125,15,13,14,15,2519,2513,2514,2519,23,21,22,23],[0,1,2,3,4,4,4,4,3662,3662,3658,3659,12,13,14,14,4048,4054,4054,4051,20,20,22,23],[0,1,2,3,4,4,4,4,9,9,10,11,3852,3853,3849,3849,4048,4053,4053,4051,20,21,21,23],[0,1,2,3,4,4,4,4,8,8,10,11,3852,3853,3848,3848,16,18,18,19,4244,4242,4242,4247],[0,1,2,3,4,4,4,4,3663,3663,3658,3659,12,13,13,15,16,17,17,19,4244,4241,4241,4247],[7876,7873,7874,7876,4,5,6,6,8271,8265,8266,8271,15,13,14,15,16,16,16,16,20,21,22,23],[7879,7873,7874,7879,5,5,6,7,8,9,10,10,8456,8461,8462,8456,16,16,16,16,20,21,22,23],[0,1,2,1,8064,8069,8070,8064,9,9,10,11,8459,8461,8462,8459,16,16,16,16,20,21,22,23],[1,1,2,3,8067,8069,8070,8067,8268,8265,8266,8268,12,13,14,14,16,16,16,16,20,21,22,23],[9408,9413,9413,9411,4,5,5,7,9800,9806,9806,9803,12,14,14,15,16,17,18,19,20,20,20,20],[9408,9414,9414,9411,4,6,6,7,8,9,9,11,9996,9993,9993,9999,16,17,18,19,20,20,20,20],[0,1,3,3,9604,9601,9601,9607,8,10,10,11,9996,9994,9994,9999,16,17,18,19,20,20,20,20],[0,2,2,3,9604,9602,9602,9607,9800,9805,9805,9803,12,13,13,15,16,17,18,19,20,20,20,20]],W1=[[2,14,22,10,16,14],[8,10,23,18,5,23],[8,11,13,10,10,8],[14,10,9,11,9,6],[14,1,18,4,0,12],[2,18,10,5,4,14],[1,10,11,12,4,2],[15,19,10,10,10,23]],X1=[[1,1,2,3,4,4,4,4,4118,4118,4114,4116,12,13,14,14,16,16,16,16,20,20,22,23],[0,0,0,0,4,5,6,4,5607,5601,5605,5605,13,13,14,15,16,16,16,16,23,21,22,23],[0,0,0,0,4,5,7,7,5792,5798,5796,5796,12,12,14,15,16,17,18,18,20,20,20,20],[0,2,2,3,4,4,4,4,4311,4309,4309,4307,12,13,15,15,16,17,17,19,20,20,20,20],[0,1,2,2,4,4,4,4,9,9,10,11,4139,4141,4137,4137,16,16,16,16,20,21,21,23],[0,0,0,0,5,5,6,7,8,9,10,10,7138,7138,7142,7136,16,16,16,16,20,21,22,22],[0,0,0,0,4,6,6,7,8,9,11,11,7331,7329,7329,7335,19,17,18,19,20,20,20,20],[0,1,3,3,4,4,4,4,8,10,10,11,4332,4330,4330,4328,16,16,18,19,20,20,20,20]],q1=[[14,10,18,10,11,14,8],[23,10,10,10,10,14,12],[14,10,9,10,10,23,14],[14,9,10,10,10,14,4],[14,18,10,10,10,14,9],[14,10,10,18,18,14,14],[12,10,10,10,10,14,23],[14,10,10,9,10,12,22]],Y1=[it,it,it,it,rt,rt,rt,rt],$1=[[0,1,2,3,4,5,6,6,9,9,10,11,12,13,14,15,16,17,19,19,20,21,22,23,4119,4113,4115,4115],[3,1,2,3,4,5,6,7,8,9,10,8,12,13,14,15,16,17,18,16,20,21,22,23,5600,5602,5602,5604],[0,0,2,3,4,5,6,7,8,9,9,11,12,13,14,15,16,17,18,19,23,21,22,23,5795,5793,5797,5795],[0,1,2,3,4,5,5,7,8,10,10,11,12,13,14,15,16,17,18,19,20,22,22,23,4304,4310,4306,4306],[0,1,2,3,5,5,6,7,8,9,10,11,12,13,14,14,16,18,18,19,20,21,22,23,4140,4142,4142,4136],[0,1,2,2,4,5,6,7,8,9,10,11,13,13,14,15,17,17,18,19,20,21,22,23,7139,7141,7141,7143],[0,1,1,3,4,5,6,7,8,9,10,11,12,14,14,15,16,17,18,19,20,21,22,22,7332,7330,7334,7332],[0,1,2,3,4,6,6,7,8,9,10,11,12,13,13,15,16,17,18,19,20,21,21,23,4333,4333,4329,4335]],Z1=[[10,14,10,14,1,1],[1,1,10,14,1,1],[14,10,10,14,1,1],[21,21,10,14,1,1],[19,14,14,10,21,21],[1,1,14,10,21,21],[14,10,14,10,21,21],[21,21,14,10,21,21],[10,14,14,10,14,10],[10,14,1,1,14,10],[10,14,10,14,14,10],[10,14,21,21,14,10],[14,10,14,10,10,14],[14,10,1,1,10,14],[14,10,10,14,10,14],[14,10,21,21,10,14],[21,21,21,21,1,1],[21,21,21,21,10,14],[21,21,21,21,21,21],[21,21,21,21,14,10],[1,1,1,1,1,1],[1,1,1,1,10,14],[1,1,1,1,21,21],[1,1,1,1,14,10]];function ka(){return{positions:[],normals:[],uvs:[],starMadeVertices:[],indices:[],faceSourceSides:[],faceDrawBuckets:[],shapeFaces:[]}}function K1(n){let e=new Ot;e.setAttribute("position",new Ut(new Float32Array(n.positions),3)),e.setAttribute("normal",new Ut(new Float32Array(n.normals),3)),e.setAttribute("uv",new Ut(new Float32Array(n.uvs),2));let t=new Ut(new Int32Array(n.starMadeVertices),4);return t.gpuType=Ks,e.setAttribute(A1,t),e.setAttribute(C1,t),e.setIndex(n.indices),e.userData.starMadeFaceSourceSides=[...n.faceSourceSides],e.userData.starMadeFaceDrawBuckets=[...n.faceDrawBuckets],e.userData.starMadeFaceDrawBucketCounts=rx(n.faceDrawBuckets),e.userData.starMadeShapeFaces=n.shapeFaces.map(ix),e.computeBoundingBox(),e.computeBoundingSphere(),e}function Va(n,e={}){let t=e.starMadeAtlasLayout,i=e.textures??e.block?.textures??P1,r=e.cubePosition??[16,16,16],s=e.chunkPosition??[128,128,128],o=e.light??[24,24,24],a=Et(e.occlusion??31,"occlusion",0,31),c=e.vertexLights,l=e.vertexOcclusion,u=0,d=Et(e.overlay??0,"overlay",0,63),h=Et(e.normalMode??0,"normalMode",0,511),m=Et(e.hitPoints??0,"hitPoints",0,7),x=e.xyScaleManip===void 0?void 0:Et(e.xyScaleManip,"xyScaleManip",0,1),g=e.active??!1,p=Et(e.orientation??I1,"orientation",0,23),f=ox(e.block,p),w=Et(e.slab??e.block?.slab??0,"slab",0,3),M=e.sideTexturesPointToOrientation??e.block?.sideTexturesPointToOrientation??!1,E=e.extendedTexture??e.block?.extendedTexture??!1,N=M?F1:E?O1:U1,A=j1(e.block?.blockStyle??0);for(let T=0;T<A;T++){if(e.visibleSides?.[T]===!1)continue;let P=n.positions.length/3,S=J1(e.block?.blockStyle??0,p,T),y=yx(sx(S,p,g,e.block,i),t),L=lx(e.textureTypeOffset,T),W=Et(y.localTile+L+(e.block?.reactorChamberSpecific?1:0),"type",0,255),D=[],G=[],ee=wi[S],U=T,z=!1;for(let J=0;J<4;J++){let te=ax(e.block?.blockStyle??0,p,f,T,J,N),ie=dx(e.block?.blockStyle??0,p,T,J,te);J===0&&(U=ie.side),z||=ie.normalMode>0;let xe=N1[ie.side][ie.vertexId],re=vx(J,ie.side,f,w),F=x??re.xyScaleManip,X=ie.normalMode>0?wu(ie.normalMode):wi[ie.side],q=ie.normalMode||h,j=q>0?wu(q):X,me=wx(ie.side,xe,r,s,{elementSize:re.elementSize,elementVertexEdge:re.elementVertexEdge,xyScaleManip:F});D.push(me),G.push(ex(me,r,s)),n.positions.push(...me),n.normals.push(...j),n.uvs.push(0,0),ee=X;let Se=c?c[u]??o:o,k=l!==void 0?Et(l[u]??a,"vertexOcclusion",0,31):a;u++,n.starMadeVertices.push(_x(r,Se),Mx({side:ie.side,layer:y.layer,type:W,hitPoints:m,animated:cx(e.block,T,e.animated),tex:ie.textureCorner,xyScaleManip:F,onlyInBuildMode:e.onlyInBuildMode??e.block?.drawOnlyInBuildMode??!1,extendedTexture:E,vertexCode:xe}),Sx(s),bx({normalMode:q,overlay:d,occlusion:k,elementSize:re.elementSize,elementVertexEdge:re.elementVertexEdge}))}n.indices.push(...Ex(P,D,ee));let B=ux(e.block?.blockStyle??0,p,U,z);n.faceSourceSides.push(T),n.faceDrawBuckets.push(B),n.shapeFaces.push(Q1(T,S,B,ee,G))}}function Ha(n={}){let e=ka();return Va(e,n),K1(e)}function j1(n){return n===5?7:6}function J1(n,e,t){return n===5&&t===6?Y1[e%8]:t}function Q1(n,e,t,i,r){let o=new Set(r.map(za)).size>=3;return{sourceSide:n,lightSide:e,drawBucket:t,normal:i,vertices:r.map(Tu),surface:o,fullAxisSide:o?tx(i,r):null}}function ex(n,e,t){let i=[e[0]-16+(t[0]-128)*32,e[1]-16+(t[1]-128)*32,e[2]-16+(t[2]-128)*32];return[(n[0]-i[0])*2,(n[1]-i[1])*2,(n[2]-i[2])*2]}function tx(n,e){let t=nx(n);if(t===null)return null;let i=new Set(D1(t).map(za)),r=new Set(e.map(za));for(let s of i)if(!r.has(s))return null;return t}function nx(n){for(let e=0;e<wi.length;e++){let t=wi[e];if(Math.abs(n[0]-t[0])<1e-4&&Math.abs(n[1]-t[1])<1e-4&&Math.abs(n[2]-t[2])<1e-4)return e}return null}function ix(n){return{sourceSide:n.sourceSide,lightSide:n.lightSide,drawBucket:n.drawBucket,normal:[n.normal[0],n.normal[1],n.normal[2]],vertices:n.vertices.map(Tu),surface:n.surface,fullAxisSide:n.fullAxisSide}}function rx(n){let e=[0,0,0,0,0,0,0];for(let t of n)e[t]=(e[t]??0)+1;return e}function Tu(n){return[n[0],n[1],n[2]]}function za(n){return`${n[0]},${n[1]},${n[2]}`}function sx(n,e,t,i,r){return i?Pi(i,n,e,t):r[L1[n]]}function ox(n,e){return n?.individualSides===3?0:(n?.individualSides??1)>=6?Ax(e,0,5):dr(e,6)}function ax(n,e,t,i,r,s){let o=hx(n,e);if(o){let a=o[i];return z1[a][r]}return s[t][i][r]}function lx(n,e){if(n===void 0)return 0;let t=Array.isArray(n)?n[e]??0:n;return Et(t,"textureTypeOffset",0,255)}function cx(n,e,t){return t!==void 0?t:n?(n.lodShape?.length??0)>0||(n.lodShapeActive?.length??0)>0?!0:$r(n)?n.individualSides!==3||e!==it&&e!==rt:!1:!1}function ux(n,e,t,i){return n===3||i?6:t}function hx(n,e){if(n===1)return k1[dr(Math.trunc(e),12)];if(n===2)return V1[e%24];if(n===3)return H1[e%6];if(n===4)return W1[e%8];if(n===5)return q1[e%8];if(n===6)return Z1[e%24]}function dx(n,e,t,i,r){return n===1?xx(dr(Math.trunc(e),12),t,i,r):n===2?fx(e%24,t,i,r):n===3?gx(e%6,t,i,r):n===4?px(e%8,t,i,r):n===5?mx(e%8,t,i,r):{side:t,vertexId:i,normalMode:0,textureCorner:r}}function fx(n,e,t,i){let r=G1[n][e*4+t],s=Math.floor(r/24),o=r-s*24;return{side:Math.floor(o/4),vertexId:o%4,normalMode:s,textureCorner:i}}function px(n,e,t,i){let r=X1[n][e*4+t],s=Math.floor(r/24),o=r-s*24;return{side:Math.floor(o/4),vertexId:o%4,normalMode:s,textureCorner:i}}function mx(n,e,t,i){let r=$1[n][e*4+t],s=Math.floor(r/24),o=r-s*24;return{side:Math.floor(o/4),vertexId:o%4,normalMode:s,textureCorner:i}}function gx(n,e,t,i){let r=e,s=t;return n===0||n===1?e===rt?s===0?(r=it,s=3):s===3&&(r=it,s=0):e===it?s===1?(r=rt,s=2):s===2&&(r=rt,s=1):e===St?s===2?(r=wt,s=1):s===3&&(r=wt,s=0):e===wt?s===2?(r=St,s=1):s===3&&(r=St,s=0):(e===Ct||e===gt)&&(s=0):n===2||n===3?e===rt||e===it?s=0:e===St?s===0?(r=wt,s=3):s===3&&(r=wt,s=0):e===wt?s===1?(r=St,s=2):s===2&&(r=St,s=1):e===Ct?s===1?(r=gt,s=2):s===2&&(r=gt,s=1):e===gt&&(s===0?(r=Ct,s=3):s===3&&(r=Ct,s=0)):e===rt?s===2?(r=it,s=1):s===3&&(r=it,s=0):e===it?s===2?(r=rt,s=1):s===3&&(r=rt,s=0):e===St||e===wt?s=0:e===Ct?s===2?(r=gt,s=1):s===3&&(r=gt,s=0):e===gt&&(s===2?(r=Ct,s=1):s===3&&(r=Ct,s=0)),{side:r,vertexId:s,normalMode:0,textureCorner:i}}function xx(n,e,t,i){let r=e,s=t,o=0;switch(n){case 0:e===it?(o=dn(it,gt),s===0?(r=rt,s=3):s===1&&(r=rt,s=2)):e===wt&&s===1?s=0:e===St&&s===2?s=1:e===gt&&(s=0);break;case 1:e===it?(o=dn(wt,it),s===2?(r=rt,s=1):s===1&&(r=rt,s=2)):e===wt?s=0:e===gt&&s===2?s=1:e===Ct&&s===1&&(s=2);break;case 2:e===it?(o=dn(it,Ct),s===2?(r=rt,s=1):s===3&&(r=rt,s=0)):e===wt&&s===0?s=3:e===St&&s===3?s=2:e===Ct&&(s=0);break;case 3:e===it?(o=dn(it,St),s===0?(r=rt,s=3):s===3&&(r=rt,s=0)):e===St||e===gt&&s===3?s=0:e===Ct&&s===0&&(s=3);break;case 4:e===rt?(o=dn(rt,gt),s===3?(r=it,s=0):s===2&&(r=it,s=1)):e===wt&&s===2?s=1:(e===St&&s===1||e===gt)&&(s=0);break;case 5:e===rt?(o=dn(rt,St),s===3?(r=it,s=0):s===0&&(r=it,s=3)):e===St?s=0:e===gt&&s===0?s=3:e===Ct&&s===3&&(s=0);break;case 6:e===rt?(o=dn(rt,Ct),s===1?(r=it,s=2):s===0&&(r=it,s=3)):e===wt&&s===3?s=2:e===St&&s===0?s=1:e===Ct&&(s=0);break;case 7:e===rt?(o=dn(rt,wt),s===1?(r=it,s=2):s===2&&(r=it,s=1)):e===wt||e===gt&&s===1?s=0:e===Ct&&s===2&&(s=1);break;case 8:e===St?(o=dn(St,gt),s===1?(r=wt,s=2):s===2&&(r=wt,s=1)):e===rt&&s===3?s=0:e===it&&s===0?s=3:e===gt&&(s=0);break;case 9:e===Ct?(o=dn(St,Ct),s===0?(r=gt,s=3):s===3&&(r=gt,s=0)):e===St?s=0:e===rt&&s===0?s=1:e===it&&s===3&&(s=2);break;case 10:e===wt?(o=dn(wt,gt),s===1?(r=St,s=2):s===2&&(r=St,s=1)):e===rt&&s===2?s=3:(e===it&&s===1||e===gt)&&(s=0);break;case 11:e===Ct?(o=dn(wt,Ct),s===1?(r=gt,s=2):s===2&&(r=gt,s=1)):e===wt?s=0:e===rt&&s===1?s=2:e===it&&s===2&&(s=1);break}return{side:r,vertexId:s,normalMode:o,textureCorner:i}}function dn(n,e){return(n+1)*64+(e+1)*8}function vx(n,e,t,i){let r=0,s=0,o=1;return i===0?{elementSize:r,elementVertexEdge:s,xyScaleManip:o}:(t===0?e===0||e===1?r=e===0?i:0:(e===2?s=n===2||n===3?i:0:e===3?s=n===0||n===1?i:0:(e===4||e===5)&&(s=n===0||n===3?i:0),o=0):t===1?e===0||e===1?r=e===0?0:i:(e===2?s=n===2||n===3?0:i:e===3?s=n===0||n===1?0:i:(e===4||e===5)&&(s=n===0||n===3?0:i),o=0):t===2?e===2||e===3?r=e===2?i:0:e===0?s=n===2||n===3?0:i:e===1||e===4?s=n===0||n===1?0:i:e===5&&(s=n===2||n===3?0:i):t===3?e===2||e===3?r=e===2?0:i:e===0?s=n===2||n===3?i:0:e===1||e===4?s=n===0||n===1?i:0:e===5&&(s=n===2||n===3?i:0):t===4?e===4||e===5?r=e===4?0:i:e===0||e===1?(s=n===0||n===3?0:i,o=0):(e===2||e===3)&&(s=n===0||n===3?0:i):t===5&&(e===4||e===5?r=e===4?i:0:e===0||e===1?(s=n===0||n===3?i:0,o=0):(e===2||e===3)&&(s=n===0||n===3?i:0)),{elementSize:r,elementVertexEdge:s,xyScaleManip:o})}function yx(n,e){return e?{layer:Et(po(n,e).layer,"layer",0,7),localTile:Et(Tl(n,e),"type",0,255)}:{layer:Math.min(7,Math.floor(Math.max(0,n)/256)),localTile:Math.max(0,n)%256}}function _x(n,e){let t=Et(n[0],"cubePosition.x",0,31),i=Et(n[1],"cubePosition.y",0,31),r=Et(n[2],"cubePosition.z",0,31),s=Et(e[0],"light.r",0,31),o=Et(e[1],"light.g",0,31),a=Et(e[2],"light.b",0,31);return t+i*32+r*1024+s*65536+o*2097152+a*67108864}function Mx(n){return n.side*4+n.layer*32+n.xyScaleManip*256+n.type*512+n.hitPoints*131072+(n.animated?R1:0)+n.tex*2097152+(n.onlyInBuildMode?8388608:0)+(n.extendedTexture?16777216:0)+n.vertexCode}function Sx(n){let e=Et(n[0],"chunkPosition.x",0,255),t=Et(n[1],"chunkPosition.y",0,255),i=Et(n[2],"chunkPosition.z",0,255);return e+t*256+i*65536}function bx(n){return n.normalMode+n.overlay*512+n.occlusion*32768+n.elementSize*1048576+n.elementVertexEdge*4194304}function wu(n){let e=Math.floor(n/64),t=Math.floor((n-e*64)/8),i=n-e*64-t*8,r=Eu(Eu(Ba(e),Ba(t)),Ba(i)),s=Math.hypot(r[0],r[1],r[2]);return s===0?[0,0,0]:[r[0]/s,r[1]/s,r[2]/s]}function Ba(n){return n<=0||n>wi.length?[0,0,0]:wi[n-1]}function Eu(n,e){return[n[0]+e[0],n[1]+e[1],n[2]+e[2]]}function wx(n,e,t,i,r){let s=wi[n],o=B1[n],a=e*.25,c=[dr(Math.floor(a*o[0]),2),dr(Math.floor(a*o[1]),2),dr(Math.floor(a*o[2]),2)],l=r.elementVertexEdge*.25,u=o.map((d,h)=>d===4&&r.xyScaleManip>.5||d===2&&r.xyScaleManip<.5?l*(c[h]>0?1:-1):0);return[t[0]-16+(-.5+Math.abs(s[0])*.5)+c[0]-u[0]+s[0]*(.5-r.elementSize*.25)+(i[0]-128)*32,t[1]-16+(-.5+Math.abs(s[1])*.5)+c[1]-u[1]+s[1]*(.5-r.elementSize*.25)+(i[1]-128)*32,t[2]-16+(-.5+Math.abs(s[2])*.5)+c[2]-u[2]+s[2]*(.5-r.elementSize*.25)+(i[2]-128)*32]}function Ex(n,e,t){return Tx(e[0],e[1],e[2],t)>=0?[n,n+1,n+2,n+2,n+3,n]:[n,n+2,n+1,n,n+3,n+2]}function Tx(n,e,t,i){let r=[e[0]-n[0],e[1]-n[1],e[2]-n[2]],s=[t[0]-n[0],t[1]-n[1],t[2]-n[2]],o=[r[1]*s[2]-r[2]*s[1],r[2]*s[0]-r[0]*s[2],r[0]*s[1]-r[1]*s[0]];return o[0]*i[0]+o[1]*i[1]+o[2]*i[2]}function Et(n,e,t,i){if(!Number.isInteger(n)||n<t||n>i)throw new Error(`${e} must be an integer between ${t} and ${i}, got ${n}`);return n}function Ax(n,e,t){return Math.max(e,Math.min(t,Math.trunc(n)))}function dr(n,e){return(n%e+e)%e}async function Rx(n){let e=async h=>{let m=await fetch(h);if(!m.ok)throw new Error(`Game resource HTTP ${m.status}`);return m.text()},[t,i]=await Promise.all([e(n.config),e(n.types)]),r=Yr(t,i),s=[],o=new Map,a=[],c=async h=>{let m=new Image;return m.src=h.url,await m.decode(),Xr(h.layer*256,m.naturalWidth,m.naturalHeight),m};await Promise.all((n.iconSheets??[]).map(async h=>{try{let m=await c(h);s.push({...h,width:m.naturalWidth,height:m.naturalHeight})}catch(m){a.push(`Inventory sheet ${h.layer}: ${m.message}`)}})),await Promise.all(n.textures.map(async h=>{try{o.set(h.layer,await c(h))}catch(m){a.push(`Block atlas ${h.layer}: ${m.message}`)}}));let l=new Map([...r].map(([h,m])=>[h,Mr(m)])),u=new Map;function d(h,m){let x=l.get(h.type);if(!x)return null;let g=Pi(x,2,h.orientation,m),p=o.get(Math.floor(g/256));if(!p)return{name:x.name,textureId:g,image:null};let f=`${h.type}:${h.orientation}:${g}`;if(!u.has(f)){let w=document.createElement("canvas");w.width=w.height=128;let M=w.getContext("2d"),E=p.naturalWidth/16,N=p.naturalWidth*.00485;if((x.blockStyle===0||x.blockStyle===6)&&h.orientation<24){let A=ka();Va(A,{block:{...x,textureIds:[0],hasActivationTexture:!1},orientation:h.orientation,visibleSides:[!1,!1,!0,!1,!1,!1]});let T=new Map;for(let L=0;L<4;L++)T.set(A.starMadeVertices[L*4+1]>>>21&3,[A.positions[L*3]+.5,A.positions[L*3+2]+.5]);let P=T.get(0),S=T.get(2),y=T.get(1);M.setTransform(S[0]-P[0],S[1]-P[1],y[0]-P[0],y[1]-P[1],P[0]*128,P[1]*128)}M.drawImage(p,g%16*E+N,Math.floor(g%256/16)*E+N,E-2*N,E-2*N,0,0,128,128),u.set(f,w.toDataURL("image/png"))}return{name:x.name,textureId:g,image:u.get(f)}}return{entries:[...r.values()],sheets:s,warnings:a,layerAppearance:d}}globalThis.SML_LOAD_LAYER_ASSETS=Rx;function Au(n){if(!Number.isFinite(n)||n<=0)throw new RangeError("Grid size must be positive and finite");let e=128,t=n/2,i=n/e,r=[],s=[],o=new Ze(5662585),a=new Ze(2768213);for(let l=0;l<=e;l++){let u=-t+l*i,d=l===e/2?o:a;for(let h=0;h<e;h++){let m=-t+h*i,x=m+i;r.push(m,0,u,x,0,u,u,0,m,u,0,x);for(let g=0;g<4;g++)s.push(d.r,d.g,d.b)}}let c=new Ot;return c.setAttribute("position",new yt(r,3)),c.setAttribute("color",new yt(s,3)),new Br(c,new vi({vertexColors:!0,toneMapped:!1}))}var eo=class{constructor(e,t,i,r){this.blockId=e.id,this.pointerId=t.pointerId,this.original={...e.position},this.base={...e.position},this.position={...e.position},this.vertical=!!t.shiftKey,this.start={x:t.clientX,y:t.clientY},this.project=i,this.validate=r,this.anchor=i(t,this.vertical,this.base),this.moved=!1,this.valid=!0}move(e){if(e.pointerId!==this.pointerId||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY)||(Math.hypot(e.clientX-this.start.x,e.clientY-this.start.y)>5&&(this.moved=!0),!this.moved))return!1;if(!!e.shiftKey!==this.vertical)return this.vertical=!!e.shiftKey,this.base={...this.position},this.anchor=this.project(e,this.vertical,this.base),!1;let t=this.project(e,this.vertical,this.base);return t?this.anchor?(this.position=this.vertical?{x:this.base.x,y:this.base.y+Math.round(t.y-this.anchor.y),z:this.base.z}:{x:this.base.x+Math.round(t.x-this.anchor.x),y:this.base.y,z:this.base.z+Math.round(t.z-this.anchor.z)},this.valid=Object.values(this.position).every(Number.isSafeInteger)&&this.validate(this.position),!0):(this.anchor=t,!1):(this.valid=!1,!0)}finish(e){return e.pointerId!==this.pointerId||e.button!==0||(this.move(e),!this.moved||!this.valid||["x","y","z"].every(t=>this.position[t]===this.original[t]))?null:{mode:"move",blockId:this.blockId,position:{...this.position}}}};var Ga={protanopia:{on:"#ffe271",off:"#91bdfd",selected:"#ffd573",controlled:"#72dbff",wires:["#ffd573","#84cbff","#f2ebff","#c6a9ff","#a2e8de"]},deuteranopia:{on:"#83e9ff",off:"#efb99b",selected:"#ffcc76",controlled:"#81ceff",wires:["#78c9ff","#ffd570","#c9afff","#ffe4cd","#94ecf1"]},tritanopia:{on:"#67f0de",off:"#ffb3cf",selected:"#ffb3cf",controlled:"#67f0de",wires:["#ff9bbd","#70ebe1","#ffccac","#b7dafe","#fce6e6"]},contrast:{on:"#ffffff",off:"#bbc1cc",selected:"#fff175",controlled:"#79ebff",wires:["#ffffff","#79ebff","#fff175","#ffbde7"]}};var Wa=Object.freeze({selected:"#e69933",controlled:"#661ae6"});function Xa(n,e){let t=new Set(e),i=new Map;for(let r of n)t.has(r.controllerId)&&i.set(r.targetId,"controlled");for(let r of t)i.set(r,"selected");return i}var to=class{#e=null;#t;constructor(e=5){if(!Number.isFinite(e)||e<0)throw new RangeError("Invalid click threshold");this.#t=e}get pending(){return this.#e!==null}begin(e,t){return this.#e||!Cu(e)?(this.cancel(),!1):(this.#e={point:{pointerId:e.pointerId,button:e.button,clientX:e.clientX,clientY:e.clientY},epoch:t,moved:!1},!0)}move(e){let t=this.#e;!t||t.point.pointerId!==e.pointerId||(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY)||Math.hypot(e.clientX-t.point.clientX,e.clientY-t.point.clientY)>this.#t)&&(t.moved=!0)}end(e,t){let i=this.#e;return!i||(e&&this.move(e),this.#e=null,!Cu(e)||i.moved||i.epoch!==t||i.point.pointerId!==e.pointerId||i.point.button!==e.button)?null:Object.freeze({...i.point})}cancel(){this.#e=null}};function Cu(n){return!!(n&&Number.isSafeInteger(n.pointerId)&&[0,1,2].includes(n.button)&&Number.isFinite(n.clientX)&&Number.isFinite(n.clientY))}var Ru={type:"change"},qa={type:"start"},Iu={type:"end"},no=new gi,Pu=new Qt,Ix=Math.cos(70*Hr.DEG2RAD),io=class extends Ln{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new R,this.cursor=new R,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:bn.ROTATE,MIDDLE:bn.DOLLY,RIGHT:bn.PAN},this.touches={ONE:bi.ROTATE,TWO:bi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return a.phi},this.getAzimuthalAngle=function(){return a.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(v){v.addEventListener("keydown",Fe),this._domElementKeyEvents=v},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",Fe),this._domElementKeyEvents=null},this.saveState=function(){i.target0.copy(i.target),i.position0.copy(i.object.position),i.zoom0=i.object.zoom},this.reset=function(){i.target.copy(i.target0),i.object.position.copy(i.position0),i.object.zoom=i.zoom0,i.object.updateProjectionMatrix(),i.dispatchEvent(Ru),i.update(),s=r.NONE},this.update=(function(){let v=new R,V=new Mn().setFromUnitVectors(e.up,new R(0,1,0)),O=V.clone().invert(),oe=new R,de=new Mn,We=new R,je=2*Math.PI;return function(_t=null){let et=i.object.position;v.copy(et).sub(i.target),v.applyQuaternion(V),a.setFromVector3(v),i.autoRotate&&s===r.NONE&&W(y(_t)),i.enableDamping?(a.theta+=c.theta*i.dampingFactor,a.phi+=c.phi*i.dampingFactor):(a.theta+=c.theta,a.phi+=c.phi);let Mt=i.minAzimuthAngle,ct=i.maxAzimuthAngle;isFinite(Mt)&&isFinite(ct)&&(Mt<-Math.PI?Mt+=je:Mt>Math.PI&&(Mt-=je),ct<-Math.PI?ct+=je:ct>Math.PI&&(ct-=je),Mt<=ct?a.theta=Math.max(Mt,Math.min(ct,a.theta)):a.theta=a.theta>(Mt+ct)/2?Math.max(Mt,a.theta):Math.min(ct,a.theta)),a.phi=Math.max(i.minPolarAngle,Math.min(i.maxPolarAngle,a.phi)),a.makeSafe(),i.enableDamping===!0?i.target.addScaledVector(u,i.dampingFactor):i.target.add(u),i.target.sub(i.cursor),i.target.clampLength(i.minTargetRadius,i.maxTargetRadius),i.target.add(i.cursor);let wn=!1;if(i.zoomToCursor&&A||i.object.isOrthographicCamera)a.radius=te(a.radius);else{let qt=a.radius;a.radius=te(a.radius*l),wn=qt!=a.radius}if(v.setFromSpherical(a),v.applyQuaternion(O),et.copy(i.target).add(v),i.object.lookAt(i.target),i.enableDamping===!0?(c.theta*=1-i.dampingFactor,c.phi*=1-i.dampingFactor,u.multiplyScalar(1-i.dampingFactor)):(c.set(0,0,0),u.set(0,0,0)),i.zoomToCursor&&A){let qt=null;if(i.object.isPerspectiveCamera){let En=v.length();qt=te(En*l);let fn=En-qt;i.object.position.addScaledVector(E,fn),i.object.updateMatrixWorld(),wn=!!fn}else if(i.object.isOrthographicCamera){let En=new R(N.x,N.y,0);En.unproject(i.object);let fn=i.object.zoom;i.object.zoom=Math.max(i.minZoom,Math.min(i.maxZoom,i.object.zoom/l)),i.object.updateProjectionMatrix(),wn=fn!==i.object.zoom;let ri=new R(N.x,N.y,0);ri.unproject(i.object),i.object.position.sub(ri).add(En),i.object.updateMatrixWorld(),qt=v.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),i.zoomToCursor=!1;qt!==null&&(this.screenSpacePanning?i.target.set(0,0,-1).transformDirection(i.object.matrix).multiplyScalar(qt).add(i.object.position):(no.origin.copy(i.object.position),no.direction.set(0,0,-1).transformDirection(i.object.matrix),Math.abs(i.object.up.dot(no.direction))<Ix?e.lookAt(i.target):(Pu.setFromNormalAndCoplanarPoint(i.object.up,i.target),no.intersectPlane(Pu,i.target))))}else if(i.object.isOrthographicCamera){let qt=i.object.zoom;i.object.zoom=Math.max(i.minZoom,Math.min(i.maxZoom,i.object.zoom/l)),qt!==i.object.zoom&&(i.object.updateProjectionMatrix(),wn=!0)}return l=1,A=!1,wn||oe.distanceToSquared(i.object.position)>o||8*(1-de.dot(i.object.quaternion))>o||We.distanceToSquared(i.target)>o?(i.dispatchEvent(Ru),oe.copy(i.object.position),de.copy(i.object.quaternion),We.copy(i.target),!0):!1}})(),this.dispose=function(){i.domElement.removeEventListener("contextmenu",Be),i.domElement.removeEventListener("pointerdown",C),i.domElement.removeEventListener("pointercancel",Z),i.domElement.removeEventListener("wheel",se),i.domElement.removeEventListener("pointermove",_),i.domElement.removeEventListener("pointerup",Z),i.domElement.getRootNode().removeEventListener("keydown",pe,{capture:!0}),i._domElementKeyEvents!==null&&(i._domElementKeyEvents.removeEventListener("keydown",Fe),i._domElementKeyEvents=null)};let i=this,r={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},s=r.NONE,o=1e-6,a=new kr,c=new kr,l=1,u=new R,d=new Ue,h=new Ue,m=new Ue,x=new Ue,g=new Ue,p=new Ue,f=new Ue,w=new Ue,M=new Ue,E=new R,N=new Ue,A=!1,T=[],P={},S=!1;function y(v){return v!==null?2*Math.PI/60*i.autoRotateSpeed*v:2*Math.PI/60/60*i.autoRotateSpeed}function L(v){let V=Math.abs(v*.01);return Math.pow(.95,i.zoomSpeed*V)}function W(v){c.theta-=v}function D(v){c.phi-=v}let G=(function(){let v=new R;return function(O,oe){v.setFromMatrixColumn(oe,0),v.multiplyScalar(-O),u.add(v)}})(),ee=(function(){let v=new R;return function(O,oe){i.screenSpacePanning===!0?v.setFromMatrixColumn(oe,1):(v.setFromMatrixColumn(oe,0),v.crossVectors(i.object.up,v)),v.multiplyScalar(O),u.add(v)}})(),U=(function(){let v=new R;return function(O,oe){let de=i.domElement;if(i.object.isPerspectiveCamera){let We=i.object.position;v.copy(We).sub(i.target);let je=v.length();je*=Math.tan(i.object.fov/2*Math.PI/180),G(2*O*je/de.clientHeight,i.object.matrix),ee(2*oe*je/de.clientHeight,i.object.matrix)}else i.object.isOrthographicCamera?(G(O*(i.object.right-i.object.left)/i.object.zoom/de.clientWidth,i.object.matrix),ee(oe*(i.object.top-i.object.bottom)/i.object.zoom/de.clientHeight,i.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),i.enablePan=!1)}})();function z(v){i.object.isPerspectiveCamera||i.object.isOrthographicCamera?l/=v:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),i.enableZoom=!1)}function B(v){i.object.isPerspectiveCamera||i.object.isOrthographicCamera?l*=v:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),i.enableZoom=!1)}function J(v,V){if(!i.zoomToCursor)return;A=!0;let O=i.domElement.getBoundingClientRect(),oe=v-O.left,de=V-O.top,We=O.width,je=O.height;N.x=oe/We*2-1,N.y=-(de/je)*2+1,E.set(N.x,N.y,1).unproject(i.object).sub(i.object.position).normalize()}function te(v){return Math.max(i.minDistance,Math.min(i.maxDistance,v))}function ie(v){d.set(v.clientX,v.clientY)}function xe(v){J(v.clientX,v.clientX),f.set(v.clientX,v.clientY)}function re(v){x.set(v.clientX,v.clientY)}function F(v){h.set(v.clientX,v.clientY),m.subVectors(h,d).multiplyScalar(i.rotateSpeed);let V=i.domElement;W(2*Math.PI*m.x/V.clientHeight),D(2*Math.PI*m.y/V.clientHeight),d.copy(h),i.update()}function X(v){w.set(v.clientX,v.clientY),M.subVectors(w,f),M.y>0?z(L(M.y)):M.y<0&&B(L(M.y)),f.copy(w),i.update()}function q(v){g.set(v.clientX,v.clientY),p.subVectors(g,x).multiplyScalar(i.panSpeed),U(p.x,p.y),x.copy(g),i.update()}function j(v){J(v.clientX,v.clientY),v.deltaY<0?B(L(v.deltaY)):v.deltaY>0&&z(L(v.deltaY)),i.update()}function me(v){let V=!1;switch(v.code){case i.keys.UP:v.ctrlKey||v.metaKey||v.shiftKey?D(2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):U(0,i.keyPanSpeed),V=!0;break;case i.keys.BOTTOM:v.ctrlKey||v.metaKey||v.shiftKey?D(-2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):U(0,-i.keyPanSpeed),V=!0;break;case i.keys.LEFT:v.ctrlKey||v.metaKey||v.shiftKey?W(2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):U(i.keyPanSpeed,0),V=!0;break;case i.keys.RIGHT:v.ctrlKey||v.metaKey||v.shiftKey?W(-2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):U(-i.keyPanSpeed,0),V=!0;break}V&&(v.preventDefault(),i.update())}function Se(v){if(T.length===1)d.set(v.pageX,v.pageY);else{let V=ot(v),O=.5*(v.pageX+V.x),oe=.5*(v.pageY+V.y);d.set(O,oe)}}function k(v){if(T.length===1)x.set(v.pageX,v.pageY);else{let V=ot(v),O=.5*(v.pageX+V.x),oe=.5*(v.pageY+V.y);x.set(O,oe)}}function Oe(v){let V=ot(v),O=v.pageX-V.x,oe=v.pageY-V.y,de=Math.sqrt(O*O+oe*oe);f.set(0,de)}function ye(v){i.enableZoom&&Oe(v),i.enablePan&&k(v)}function Pe(v){i.enableZoom&&Oe(v),i.enableRotate&&Se(v)}function Ie(v){if(T.length==1)h.set(v.pageX,v.pageY);else{let O=ot(v),oe=.5*(v.pageX+O.x),de=.5*(v.pageY+O.y);h.set(oe,de)}m.subVectors(h,d).multiplyScalar(i.rotateSpeed);let V=i.domElement;W(2*Math.PI*m.x/V.clientHeight),D(2*Math.PI*m.y/V.clientHeight),d.copy(h)}function He(v){if(T.length===1)g.set(v.pageX,v.pageY);else{let V=ot(v),O=.5*(v.pageX+V.x),oe=.5*(v.pageY+V.y);g.set(O,oe)}p.subVectors(g,x).multiplyScalar(i.panSpeed),U(p.x,p.y),x.copy(g)}function De(v){let V=ot(v),O=v.pageX-V.x,oe=v.pageY-V.y,de=Math.sqrt(O*O+oe*oe);w.set(0,de),M.set(0,Math.pow(w.y/f.y,i.zoomSpeed)),z(M.y),f.copy(w);let We=(v.pageX+V.x)*.5,je=(v.pageY+V.y)*.5;J(We,je)}function Ee(v){i.enableZoom&&De(v),i.enablePan&&He(v)}function nt(v){i.enableZoom&&De(v),i.enableRotate&&Ie(v)}function C(v){i.enabled!==!1&&(T.length===0&&(i.domElement.setPointerCapture(v.pointerId),i.domElement.addEventListener("pointermove",_),i.domElement.addEventListener("pointerup",Z)),!ke(v)&&(Te(v),v.pointerType==="touch"?he(v):ne(v)))}function _(v){i.enabled!==!1&&(v.pointerType==="touch"?be(v):ae(v))}function Z(v){switch(fe(v),T.length){case 0:i.domElement.releasePointerCapture(v.pointerId),i.domElement.removeEventListener("pointermove",_),i.domElement.removeEventListener("pointerup",Z),i.dispatchEvent(Iu),s=r.NONE;break;case 1:let V=T[0],O=P[V];he({pointerId:V,pageX:O.x,pageY:O.y});break}}function ne(v){let V;switch(v.button){case 0:V=i.mouseButtons.LEFT;break;case 1:V=i.mouseButtons.MIDDLE;break;case 2:V=i.mouseButtons.RIGHT;break;default:V=-1}switch(V){case bn.DOLLY:if(i.enableZoom===!1)return;xe(v),s=r.DOLLY;break;case bn.ROTATE:if(v.ctrlKey||v.metaKey||v.shiftKey){if(i.enablePan===!1)return;re(v),s=r.PAN}else{if(i.enableRotate===!1)return;ie(v),s=r.ROTATE}break;case bn.PAN:if(v.ctrlKey||v.metaKey||v.shiftKey){if(i.enableRotate===!1)return;ie(v),s=r.ROTATE}else{if(i.enablePan===!1)return;re(v),s=r.PAN}break;default:s=r.NONE}s!==r.NONE&&i.dispatchEvent(qa)}function ae(v){switch(s){case r.ROTATE:if(i.enableRotate===!1)return;F(v);break;case r.DOLLY:if(i.enableZoom===!1)return;X(v);break;case r.PAN:if(i.enablePan===!1)return;q(v);break}}function se(v){i.enabled===!1||i.enableZoom===!1||s!==r.NONE||(v.preventDefault(),i.dispatchEvent(qa),j(Ae(v)),i.dispatchEvent(Iu))}function Ae(v){let V=v.deltaMode,O={clientX:v.clientX,clientY:v.clientY,deltaY:v.deltaY};switch(V){case 1:O.deltaY*=16;break;case 2:O.deltaY*=100;break}return v.ctrlKey&&!S&&(O.deltaY*=10),O}function pe(v){v.key==="Control"&&(S=!0,i.domElement.getRootNode().addEventListener("keyup",ue,{passive:!0,capture:!0}))}function ue(v){v.key==="Control"&&(S=!1,i.domElement.getRootNode().removeEventListener("keyup",ue,{passive:!0,capture:!0}))}function Fe(v){i.enabled===!1||i.enablePan===!1||me(v)}function he(v){switch(qe(v),T.length){case 1:switch(i.touches.ONE){case bi.ROTATE:if(i.enableRotate===!1)return;Se(v),s=r.TOUCH_ROTATE;break;case bi.PAN:if(i.enablePan===!1)return;k(v),s=r.TOUCH_PAN;break;default:s=r.NONE}break;case 2:switch(i.touches.TWO){case bi.DOLLY_PAN:if(i.enableZoom===!1&&i.enablePan===!1)return;ye(v),s=r.TOUCH_DOLLY_PAN;break;case bi.DOLLY_ROTATE:if(i.enableZoom===!1&&i.enableRotate===!1)return;Pe(v),s=r.TOUCH_DOLLY_ROTATE;break;default:s=r.NONE}break;default:s=r.NONE}s!==r.NONE&&i.dispatchEvent(qa)}function be(v){switch(qe(v),s){case r.TOUCH_ROTATE:if(i.enableRotate===!1)return;Ie(v),i.update();break;case r.TOUCH_PAN:if(i.enablePan===!1)return;He(v),i.update();break;case r.TOUCH_DOLLY_PAN:if(i.enableZoom===!1&&i.enablePan===!1)return;Ee(v),i.update();break;case r.TOUCH_DOLLY_ROTATE:if(i.enableZoom===!1&&i.enableRotate===!1)return;nt(v),i.update();break;default:s=r.NONE}}function Be(v){i.enabled!==!1&&v.preventDefault()}function Te(v){T.push(v.pointerId)}function fe(v){delete P[v.pointerId];for(let V=0;V<T.length;V++)if(T[V]==v.pointerId){T.splice(V,1);return}}function ke(v){for(let V=0;V<T.length;V++)if(T[V]==v.pointerId)return!0;return!1}function qe(v){let V=P[v.pointerId];V===void 0&&(V=new Ue,P[v.pointerId]=V),V.set(v.pageX,v.pageY)}function ot(v){let V=v.pointerId===T[0]?T[1]:T[0];return P[V]}i.domElement.addEventListener("contextmenu",Be),i.domElement.addEventListener("pointerdown",C),i.domElement.addEventListener("pointercancel",Z),i.domElement.addEventListener("wheel",se,{passive:!1}),i.domElement.getRootNode().addEventListener("keydown",pe,{passive:!0,capture:!0}),this.update()}};var ro=class extends Gs{constructor(e){super(e)}parse(e){function t(U){switch(U.image_type){case h:case g:if(U.colormap_length>256||U.colormap_size!==24||U.colormap_type!==1)throw new Error("THREE.TGALoader: Invalid type colormap data for indexed type.");break;case m:case x:case p:case f:if(U.colormap_type)throw new Error("THREE.TGALoader: Invalid type colormap data for colormap type.");break;case d:throw new Error("THREE.TGALoader: No data.");default:throw new Error("THREE.TGALoader: Invalid type "+U.image_type)}if(U.width<=0||U.height<=0)throw new Error("THREE.TGALoader: Invalid image size.");if(U.pixel_size!==8&&U.pixel_size!==16&&U.pixel_size!==24&&U.pixel_size!==32)throw new Error("THREE.TGALoader: Invalid pixel size "+U.pixel_size)}function i(U,z,B,J,te){let ie,xe,re=B.pixel_size>>3,F=B.width*B.height*re;if(z&&(xe=te.subarray(J,J+=B.colormap_length*(B.colormap_size>>3))),U){ie=new Uint8Array(F);let X,q,j,me=0,Se=new Uint8Array(re);for(;me<F;)if(X=te[J++],q=(X&127)+1,X&128){for(j=0;j<re;++j)Se[j]=te[J++];for(j=0;j<q;++j)ie.set(Se,me+j*re);me+=re*q}else{for(q*=re,j=0;j<q;++j)ie[me+j]=te[J++];me+=q}}else ie=te.subarray(J,J+=z?B.width*B.height:F);return{pixel_data:ie,palettes:xe}}function r(U,z,B,J,te,ie,xe,re,F){let X=F,q,j=0,me,Se,k=y.width;for(Se=z;Se!==J;Se+=B)for(me=te;me!==xe;me+=ie,j++)q=re[j],U[(me+k*Se)*4+3]=255,U[(me+k*Se)*4+2]=X[q*3+0],U[(me+k*Se)*4+1]=X[q*3+1],U[(me+k*Se)*4+0]=X[q*3+2];return U}function s(U,z,B,J,te,ie,xe,re){let F,X=0,q,j,me=y.width;for(j=z;j!==J;j+=B)for(q=te;q!==xe;q+=ie,X+=2)F=re[X+0]+(re[X+1]<<8),U[(q+me*j)*4+0]=(F&31744)>>7,U[(q+me*j)*4+1]=(F&992)>>2,U[(q+me*j)*4+2]=(F&31)<<3,U[(q+me*j)*4+3]=F&32768?0:255;return U}function o(U,z,B,J,te,ie,xe,re){let F=0,X,q,j=y.width;for(q=z;q!==J;q+=B)for(X=te;X!==xe;X+=ie,F+=3)U[(X+j*q)*4+3]=255,U[(X+j*q)*4+2]=re[F+0],U[(X+j*q)*4+1]=re[F+1],U[(X+j*q)*4+0]=re[F+2];return U}function a(U,z,B,J,te,ie,xe,re){let F=0,X,q,j=y.width;for(q=z;q!==J;q+=B)for(X=te;X!==xe;X+=ie,F+=4)U[(X+j*q)*4+2]=re[F+0],U[(X+j*q)*4+1]=re[F+1],U[(X+j*q)*4+0]=re[F+2],U[(X+j*q)*4+3]=re[F+3];return U}function c(U,z,B,J,te,ie,xe,re){let F,X=0,q,j,me=y.width;for(j=z;j!==J;j+=B)for(q=te;q!==xe;q+=ie,X++)F=re[X],U[(q+me*j)*4+0]=F,U[(q+me*j)*4+1]=F,U[(q+me*j)*4+2]=F,U[(q+me*j)*4+3]=255;return U}function l(U,z,B,J,te,ie,xe,re){let F=0,X,q,j=y.width;for(q=z;q!==J;q+=B)for(X=te;X!==xe;X+=ie,F+=2)U[(X+j*q)*4+0]=re[F+0],U[(X+j*q)*4+1]=re[F+0],U[(X+j*q)*4+2]=re[F+0],U[(X+j*q)*4+3]=re[F+1];return U}function u(U,z,B,J,te){let ie,xe,re,F,X,q;switch((y.flags&w)>>M){default:case A:ie=0,re=1,X=z,xe=0,F=1,q=B;break;case E:ie=0,re=1,X=z,xe=B-1,F=-1,q=-1;break;case T:ie=z-1,re=-1,X=-1,xe=0,F=1,q=B;break;case N:ie=z-1,re=-1,X=-1,xe=B-1,F=-1,q=-1;break}if(D)switch(y.pixel_size){case 8:c(U,xe,F,q,ie,re,X,J);break;case 16:l(U,xe,F,q,ie,re,X,J);break;default:throw new Error("THREE.TGALoader: Format not supported.")}else switch(y.pixel_size){case 8:r(U,xe,F,q,ie,re,X,J,te);break;case 16:s(U,xe,F,q,ie,re,X,J);break;case 24:o(U,xe,F,q,ie,re,X,J);break;case 32:a(U,xe,F,q,ie,re,X,J);break;default:throw new Error("THREE.TGALoader: Format not supported.")}return U}let d=0,h=1,m=2,x=3,g=9,p=10,f=11,w=48,M=4,E=0,N=1,A=2,T=3;if(e.length<19)throw new Error("THREE.TGALoader: Not enough data to contain header.");let P=0,S=new Uint8Array(e),y={id_length:S[P++],colormap_type:S[P++],image_type:S[P++],colormap_index:S[P++]|S[P++]<<8,colormap_length:S[P++]|S[P++]<<8,colormap_size:S[P++],origin:[S[P++]|S[P++]<<8,S[P++]|S[P++]<<8],width:S[P++]|S[P++]<<8,height:S[P++]|S[P++]<<8,pixel_size:S[P++],flags:S[P++]};if(t(y),y.id_length+P>e.length)throw new Error("THREE.TGALoader: No data.");P+=y.id_length;let L=!1,W=!1,D=!1;switch(y.image_type){case g:L=!0,W=!0;break;case h:W=!0;break;case p:L=!0;break;case m:break;case f:L=!0,D=!0;break;case x:D=!0;break}let G=new Uint8Array(y.width*y.height*4),ee=i(L,W,y,P,S);return u(G,y.width,y.height,ee.pixel_data,ee.palettes),{data:G,width:y.width,height:y.height,flipY:!0,generateMipmaps:!0,minFilter:Ft}}};async function Nu(n){let e=n.tileSize??64,t=n.pack??"Default",i=n.textureLoader??new cr,r=El(e),s=r.layers.filter(h=>n.includeCustom!==!1||h.layer!==7),o=new Map,a=()=>Promise.all(s.map(async h=>{let m=await Du(i,Lu(n,t,e,h.name,h.layer));Ya(m,n),o.set(h.layer,m)}));async function c(){if(!n.includeNormals)return;let h=new Map;return await Promise.all(s.map(async m=>{let x=await Lx(i,Lu(n,t,e,`${m.name}_NRM`,m.layer));x&&(Ya(x,n),h.set(m.layer,x))})),h}async function l(){if(n.includeOverlay===!1)return;let h=await Du(i,Uu(n.baseUrl,t,e,r.overlayName));return Ya(h,n),h}if(n.parallel){let[,h,m]=await Promise.all([a(),c(),l()]);return{layout:r,layers:o,normalLayers:h,overlay:m}}await a();let u=await c(),d=await l();return{layout:r,layers:o,normalLayers:u,overlay:d}}function Uu(n,e,t,i){return`${n.replace(/\/+$/g,"")}/${encodeURIComponent(e)}/${t}/${i}.png`}function Px(n,e,t){return`${n.replace(/\/+$/g,"")}/${e}/${t}.png`}function Lu(n,e,t,i,r){return r===7&&n.customBaseUrl?Px(n.customBaseUrl,t,i):Uu(n.baseUrl,e,t,i)}function Ya(n,e){n.colorSpace=Dt,n.flipY=!1,n.wrapS=e.wrapS??en,n.wrapT=e.wrapT??en,n.magFilter=bt,n.minFilter=Ft,n.needsUpdate=!0}function Du(n,e){return new Promise((t,i)=>{n.load(e,t,void 0,i)})}function Lx(n,e){return new Promise(t=>{n.load(e,t,void 0,()=>t(void 0))})}var fr=Object.freeze({});function Fu(n){let e=Object.create(null);for(let[t,i]of Object.entries(n)){if(!/^data\/shader\/[^\\\u0000]+$/.test(t)||t.split("/").includes("..")||typeof i!="string")throw new Error(`Invalid StarMade shader entry: ${t}`);e[t]=i}fr=Object.freeze(e)}var Dx=/^\s*#version\s+.+$/gm,Nx=/^\s*#extension\s+.+$/gm,Bu=/\bgl_TexCoord\s*\[\s*([0-9]+)\s*\]/g,zu=/\bgl_LightSource\s*\[\s*([^\]]+)\s*\]/g,Ux=/\bgl_FrontLightProduct\s*\[\s*([^\]]+)\s*\]/g,Fx=/\bgl_MultiTexCoord([0-9]+)\b/g,ku=/\bgl_TextureMatrix\s*\[\s*([^\]]+)\s*\]/g;var Ox=/\b(?:sampler2DArray|texture2DArray|shadow2DArray|shadow2DArrayOffset)\b/,Bx=["struct StarMadeCompatLightSource {","  vec4 ambient;","  vec4 diffuse;","  vec4 specular;","  vec4 position;","  vec4 halfVector;","  vec3 spotDirection;","  float spotExponent;","  float spotCutoff;","  float spotCosCutoff;","  float constantAttenuation;","  float linearAttenuation;","  float quadraticAttenuation;","};"].join(`
`),zx=["struct StarMadeCompatMaterial {","  vec4 emission;","  vec4 ambient;","  vec4 diffuse;","  vec4 specular;","  float shininess;","};"].join(`
`),kx=["struct StarMadeCompatLightModel {","  vec4 ambient;","};"].join(`
`),Vx=["struct StarMadeCompatLightModelProduct {","  vec4 sceneColor;","};"].join(`
`),Hx=["struct StarMadeCompatLightProduct {","  vec4 ambient;","  vec4 diffuse;","  vec4 specular;","};"].join(`
`),Gx=["struct StarMadeCompatFog {","  vec4 color;","  float density;","  float start;","  float end;","  float scale;","};"].join(`
`);function Za(n,e){let t=new Set,i=e.target??"webgl1",r=n.replace(Dx,"").replace(Nx,"");r=Xx(r),r=qx(r);let s=Yx(r),o=Zx(r),a=Kx(r),c=/\bgl_LightSource\s*\[/.test(r),l=/\bgl_TextureMatrix\s*\[/.test(r),u=/\bgl_FrontMaterial\b/.test(r),d=/\bgl_LightModel\b/.test(r),h=/\bgl_FrontLightModelProduct\b/.test(r),m=/\bgl_FrontLightProduct\s*\[/.test(r),x=/\bgl_Fog\b/.test(r),g=e.stage==="vertex"&&e.vertexAttributeName?Ou(e.vertexAttributeName):"vec4(position, 1.0)";r=r.replace(/\bftransform\s*\(\s*\)/g,`projectionMatrix * modelViewMatrix * ${g}`),r=r.replace(Bu,(p,f)=>`vTexCoord${f}`),r=r.replace(zu,(p,f)=>`starMadeLightSources[${f.trim()}]`),r=r.replace(Ux,(p,f)=>`starMadeFrontLightProducts[${f.trim()}]`),r=r.replace(ku,(p,f)=>`starMadeTextureMatrices[${f.trim()}]`),r=r.replace(/\bgl_ModelViewProjectionMatrix\b/g,"(projectionMatrix * modelViewMatrix)").replace(/\bgl_ModelViewMatrix\b/g,"modelViewMatrix").replace(/\bgl_ProjectionMatrix\b/g,"projectionMatrix").replace(/\bgl_NormalMatrix\b/g,"normalMatrix").replace(/\bgl_FrontMaterial\b/g,"starMadeFrontMaterial").replace(/\bgl_LightModel\b/g,"starMadeLightModel").replace(/\bgl_FrontLightModelProduct\b/g,"starMadeFrontLightModelProduct").replace(/\bgl_Fog\b/g,"starMadeFog"),e.stage==="vertex"&&(r=r.replace(/\bgl_Vertex\b/g,g).replace(/\bgl_Normal\b/g,"normal").replace(/\bgl_Color\b/g,"vec4(color, 1.0)").replace(/\bgl_MultiTexCoord0\b/g,"vec4(uv, 0.0, 1.0)"),e.vertexAttributeName&&(r=Wx(r,Ou(e.vertexAttributeName)))),c&&(r=jx(r,o,e.lightSourceCount)),l&&(r=Jx(r,a)),r=Qx(r,{usesFog:x,usesLightModel:d,usesLightModelProduct:h,usesLightProduct:m,usesMaterial:u}),r=ev(r,s),r=tv(r),i==="webgl2"&&(r=nv(r,e.stage)),/\bgl_LightSource\b/.test(r)&&t.add("unindexed gl_LightSource usage requires manual review"),/\bgl_TexCoord\b/.test(r)&&t.add("unindexed gl_TexCoord usage requires manual review"),/\b(?:gl_FrontMaterial|gl_LightModel|gl_FrontLightModelProduct|gl_FrontLightProduct|gl_Fog)\b/.test(r)&&t.add("unsupported fixed-function material, light model or fog usage requires manual review");for(let p of $x(r))p>0&&t.add(`gl_MultiTexCoord${p} requires an additional Three.js UV attribute mapping`);return i!=="webgl2"&&Ox.test(r)&&t.add("texture arrays require WebGL2 or a texture-array compatibility path"),{source:r,warnings:[...t].sort()}}function Ou(n){if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(n))throw new Error(`Invalid GLSL attribute name: ${n}`);return n}function Wx(n,e){return new RegExp(`\\b(?:attribute|in)\\s+vec4\\s+${e}\\s*;`).test(n)?n:`attribute vec4 ${e};
${n.trimStart()}`}function Xx(n){return n.replace(/^(\s*uniform\s+[^;=]+?)\s*=\s*[^;]+;/gm,"$1;")}function qx(n){return n.replace(/\buniform\s+int\s+animationTime\s*;/g,"uniform float animationTime;").replace(/\btangent\s*=\s*tangents\s*\(\s*normals\s*\[\s*int\s*\(\s*nAf\s*\)\s*\]\s*\+\s*tangents\s*\[\s*int\s*\(\s*nBf\s*\)\s*\]\s*\+\s*tangents\s*\[\s*int\s*\(\s*nCf\s*\)\s*\]\s*\)\s*;/g,"tangent = normalize(tangents[int(nAf)] + tangents[int(nBf)] + tangents[int(nCf)]);")}function Yx(n){let e=new Set;for(let t of n.matchAll(Bu))e.add(Number(t[1]));return[...e].sort((t,i)=>t-i)}function $x(n){let e=new Set;for(let t of n.matchAll(Fx))e.add(Number(t[1]));return[...e].sort((t,i)=>t-i)}function Zx(n){let e=new Set;for(let t of n.matchAll(zu)){let i=Number(t[1].trim());Number.isInteger(i)&&i>=0&&e.add(i)}return[...e].sort((t,i)=>t-i)}function Kx(n){let e=new Set;for(let t of n.matchAll(ku)){let i=Number(t[1].trim());Number.isInteger(i)&&i>=0&&e.add(i)}return[...e].sort((t,i)=>t-i)}function jx(n,e,t){let i=e.length>0?Math.max(...e)+1:0,s=`uniform StarMadeCompatLightSource starMadeLightSources[${Math.max(t??8,i)}];`,o=[n.includes("struct StarMadeCompatLightSource")?void 0:Bx,n.includes("uniform StarMadeCompatLightSource starMadeLightSources")?void 0:s].filter(a=>a!==void 0);return o.length===0?n:`${o.join(`
`)}
${n.trimStart()}`}function Jx(n,e){let t=e.length>0?Math.max(...e)+1:0,r=`uniform mat4 starMadeTextureMatrices[${Math.max(8,t)}];`;return n.includes("uniform mat4 starMadeTextureMatrices")?n:`${r}
${n.trimStart()}`}function Qx(n,e){let t=[e.usesMaterial&&!n.includes("struct StarMadeCompatMaterial")?zx:void 0,e.usesMaterial&&!n.includes("uniform StarMadeCompatMaterial starMadeFrontMaterial")?"uniform StarMadeCompatMaterial starMadeFrontMaterial;":void 0,e.usesLightModel&&!n.includes("struct StarMadeCompatLightModel")?kx:void 0,e.usesLightModel&&!n.includes("uniform StarMadeCompatLightModel starMadeLightModel")?"uniform StarMadeCompatLightModel starMadeLightModel;":void 0,e.usesLightModelProduct&&!n.includes("struct StarMadeCompatLightModelProduct")?Vx:void 0,e.usesLightModelProduct&&!n.includes("uniform StarMadeCompatLightModelProduct starMadeFrontLightModelProduct")?"uniform StarMadeCompatLightModelProduct starMadeFrontLightModelProduct;":void 0,e.usesLightProduct&&!n.includes("struct StarMadeCompatLightProduct")?Hx:void 0,e.usesLightProduct&&!n.includes("uniform StarMadeCompatLightProduct starMadeFrontLightProducts")?"uniform StarMadeCompatLightProduct starMadeFrontLightProducts[8];":void 0,e.usesFog&&!n.includes("struct StarMadeCompatFog")?Gx:void 0,e.usesFog&&!n.includes("uniform StarMadeCompatFog starMadeFog")?"uniform StarMadeCompatFog starMadeFog;":void 0].filter(i=>i!==void 0);return t.length===0?n:`${t.join(`
`)}
${n.trimStart()}`}function ev(n,e){let t=e.map(i=>`varying vec4 vTexCoord${i};`).filter(i=>!n.includes(i));return t.length===0?n:`${t.join(`
`)}
${n.trimStart()}`}function tv(n){let e=[/\boverlayTex\b/.test(n)&&!/\buniform\s+sampler2D\s+overlayTex\s*;/.test(n)?"uniform sampler2D overlayTex;":void 0].filter(t=>t!==void 0);return e.length===0?n:`${e.join(`
`)}
${n.trimStart()}`}function nv(n,e){let t=n.replace(/\bshadow2DArrayOffset\s*\(/g,"textureOffset(").replace(/\bshadow2DArray\s*\(/g,"texture(").replace(/\btexture2DArray\s*\(/g,"texture(").replace(/\btexture2DLod\s*\(/g,"textureLod(").replace(/\btexture2D\s*\(/g,"texture(").replace(/\btextureCube\s*\(/g,"texture(");if(t=iv(t),e==="vertex")t=$a(t,"attribute","in"),t=$a(t,"varying","out");else{let i=/\bgl_FragColor\b/.test(t);t=$a(t,"varying","in").replace(/\bgl_FragColor\b/g,"starMadeFragColor"),i&&!/\bout\s+vec4\s+starMadeFragColor\s*;/.test(t)&&(t=`out vec4 starMadeFragColor;
${t.trimStart()}`)}return["#version 300 es","precision highp float;","precision highp int;","precision highp sampler2DArray;","precision highp sampler2DArrayShadow;",t.trimStart()].join(`
`)}function $a(n,e,t){return n.replace(new RegExp(`(^|\\n)(\\s*)${e}\\b`,"g"),`$1$2${t}`)}function iv(n){return n.replace(/\b1\s*-\s*t\b/g,"1.0-t").replace(/\byPos\s*\*\s*256\b/g,"yPos * 256.0").replace(/\bshininess\s*=\s*30\s*;/g,"shininess = 30.0;").replace(/\bselectTime\s*>\s*0\b/g,"selectTime > 0.0")}var rv={"cube.simple":{id:"cube.simple",label:"Simple cube debug shader",vertexPath:"data/shader/cube/quads13/simplecube.vsh",fragmentPath:"data/shader/cube/quads13/simplecube.fsh",defaultDefines:[],optionalDefines:["threeComp","shader4","force130","INTATT"],notes:"Flat debug cube shader used by StarMade as a minimal cube rendering path."},"cube.quads13":{id:"cube.quads13",label:"Primary packed cube shader",vertexPath:"data/shader/cube/quads13/cube-3rd.vsh",fragmentPath:"data/shader/cube/quads13/cubeTArray.fsh",defaultDefines:["owntangent"],optionalDefines:["normalmap","normaltexarray","texarray","shadow","VSM","vertexLighting","nospotlights","lightall","blended","shader4","force130","intel130","chunk16","INTATT","noemission","virtual"],notes:"Main StarMade cube path for packed chunk geometry, atlas textures, lighting, alpha and animation."},"cube.shadow":{id:"cube.shadow",label:"Cube shadow shader",vertexPath:"data/shader/cube/quads13/shadowcube.vsh",fragmentPath:"data/shader/cube/quads13/shadowcube.fsh",defaultDefines:["owntangent"],optionalDefines:["blended","VSM","vertexLighting","shader4","force130","intel130","INTATT"],notes:"Depth and alpha-aware cube shadow pass."},"cube.depth":{id:"cube.depth",label:"Cube depth shader",vertexPath:"data/shader/cube/quads13/depthcube.vsh",fragmentPath:"data/shader/cube/quads13/depthcube.fsh",defaultDefines:["owntangent"],optionalDefines:["VSM","vertexLighting","shader4","force130","intel130","INTATT"],notes:"Linearized depth pass for cube impostors and visibility effects."},"cube.lod":{id:"cube.lod",label:"LOD model cube shader",vertexPath:"data/shader/cube/lodCube/lodcube.vert.glsl",fragmentPath:"data/shader/cube/lodCube/lodcube.frag.glsl",defaultDefines:["owntangent"],optionalDefines:["normalmap","shadow","VSM","shader4","force130"],notes:"Material path for Ogre LOD meshes that still use StarMade cube lighting."},"cube.lodShadow":{id:"cube.lodShadow",label:"LOD model shadow shader",vertexPath:"data/shader/cube/lodCube/lodcube.vert.glsl",fragmentPath:"data/shader/cube/lodCube/lodcube-shadow.frag.glsl",defaultDefines:["owntangent"],optionalDefines:["normalmap","shadow","VSM","shader4","force130"],notes:"Shadow pass used by StarMade LOD meshes."},"cube.shield":{id:"cube.shield",label:"Shield cube shader",vertexPath:"data/shader/cube/shieldCube/shieldcube.vsh",fragmentPath:"data/shader/cube/shieldCube/shieldcube.fsh",defaultDefines:[],optionalDefines:["shader4","force130","INTATT"],notes:"Specialized animated cube path for shield visuals."},"cube.jump":{id:"cube.jump",label:"Jump cube shader",vertexPath:"data/shader/cube/jumpCube/jumpcube.vsh",fragmentPath:"data/shader/cube/jumpCube/jumpcube.fsh",defaultDefines:[],optionalDefines:["shader4","force130","INTATT"],notes:"Specialized cube shader used by jump-related effects."}};function Vu(n){return rv[n]}var sv=/^#IMPORT\s+(.+?)\s*$/,ov=/^#(DELAYED)?(IFDEF|ELSEIF|ELSE|ENDIF)(?:\s+([A-Za-z0-9_]+))?\s*$/;function av(n,e={}){return Xu(n,qu(e),[])}function lv(n){let e=Wu(n),t=fr[e];if(t===void 0)throw new Error(`Unknown embedded StarMade shader source: ${n}`);return t}function Hu(n,e={}){return av(lv(n),qu(e))}function Gu(n,e={}){let t=Vu(n),r=[...e.includeDefaultDefines===!1?[]:t.defaultDefines,...e.defines??[]];return{id:n,vertexPath:t.vertexPath,fragmentPath:t.fragmentPath,defines:r,vertexShader:Hu(t.vertexPath,{...e,defines:r}),fragmentShader:Hu(t.fragmentPath,{...e,defines:r})}}function Wu(n){let e=n.replaceAll("\\","/").replace(/^\/+/,""),t=e.indexOf("data/shader/"),i=t>=0?e.slice(t):e,r=i.split("/");if(i.length===0||r.some(s=>s.length===0||s==="."||s===".."))throw new Error(`Invalid StarMade shader path: ${n}`);return i}function Xu(n,e,t){let i=new Set(e.defines??[]),r=[],s=[];for(let o of n.split(/\r?\n/)){let a=o.trim(),c=a.match(sv),l=a.match(ov);if(c){Ka(s)&&r.push(cv(c[1],e,t));continue}if(l){uv(l[2],l[3],i,s);continue}if(Ka(s)){let u=a.match(/^#DYNAMIC_CUBE_(MAIN|NORMAL)_(UNIFORMS|SAMPLE)$/);if(u){let d=u[1]==="MAIN"?"mainTex":"normalTex",h=[0,1,2,3,7];r.push(u[2]==="UNIFORMS"?h.map(m=>`uniform sampler2D ${d}${m};`).join(`
`):h.slice(0,-1).map(m=>`if (layer <= ${m}.5) return texture2D(${d}${m}, uv);`).join(`
`)+`
return texture2D(${d}7, uv);`)}else r.push(o)}}if(s.length>0&&e.strictConditionals===!0)throw new Error("Unclosed StarMade shader conditional block");return r.join(`
`)}function cv(n,e,t){let i=Wu(n.replace(/^["']|["']$/g,"")),s=e.sources[i];if(s===void 0)throw new Error(`Missing StarMade shader import: ${i}`);if(t.includes(i))throw new Error(`Circular StarMade shader import: ${[...t,i].join(" -> ")}`);return Xu(s,e,[...t,i])}function uv(n,e,t,i){if(n==="IFDEF"){if(!e)throw new Error("#IFDEF requires a define name");let s=Ka(i),o=s&&t.has(e);i.push({parentActive:s,active:o,matched:o});return}let r=i.at(-1);if(!r)throw new Error(`#${n} without matching #IFDEF`);if(n==="ELSEIF"){if(!e)throw new Error("#ELSEIF requires a define name");let s=r.parentActive&&!r.matched&&t.has(e);r.active=s,r.matched=r.matched||s;return}if(n==="ELSE"){let s=r.parentActive&&!r.matched;r.active=s,r.matched=!0;return}i.pop()}function Ka(n){return n.at(-1)?.active??!0}function qu(n){return{...n,sources:n.sources??fr}}function $u(n,e={}){let t=e.target??"webgl2",i=Gu(n,{defines:e.defines,includeDefaultDefines:e.includeDefaultDefines}),r=Za(i.vertexShader,{stage:"vertex",lightSourceCount:e.lightSourceCount,target:t,vertexAttributeName:e.vertexAttributeName}),s=Za(i.fragmentShader,{stage:"fragment",lightSourceCount:e.lightSourceCount,target:t}),o=Yu(n,r.source),a=Yu(n,s.source);return{id:n,target:t,defines:i.defines,vertexSource:o,fragmentSource:a,vertexWarnings:r.warnings,fragmentWarnings:s.warnings}}function Yu(n,e){if(n==="cube.shadow")return e.replace(/float\s+xIndex\s*=\s*typeI\s*&\s*15\s*;/g,"float xIndex = float(typeI & 15);").replace(/float\s+yIndex\s*=\s*typeI\s*>>\s*4\s*;/g,"float yIndex = float(typeI >> 4);");if(n==="cube.lod"||n==="cube.lodShadow")return e.replace(/\bout\s+vec3\s+normal\s*;/g,"out vec3 starMadeLodNormal;").replace(/\bin\s+vec3\s+normal\s*;/g,"in vec3 starMadeLodNormal;").replace(/\bnormal\s*=\s*normal\.xyz\s*;/g,"starMadeLodNormal = normal.xyz;").replace(/calculateLight\(vec3 lightPos,/g,"calculateLight(bool localLight, vec3 lightPos,").replace(/calculateLight\(\s*lightPos,/g,"calculateLight(false, lightPos,").replace(/calculateLight\(\s*lightVec\[/g,"calculateLight(true, lightVec[").replace("vec3 lightDir = normalize(starMadeLightSources[0].position.xyz - vPos.xyz);",`vec3 localDirection = (viewMatrix * vec4(lightPos, 0.0)).xyz;
vec3 lightDir = localLight ? localDirection / max(length(localDirection), 0.000001) : normalize(starMadeLightSources[0].position.xyz - vPos.xyz);`).replace("float blockLightSourceItensity = 1.0;","float blockLightSourceItensity = localLight ? max(dot(normalDirection, lightDir), 0.0) : 1.0;").replace("max(emissive*tex.rgb, lightedColor.rgb)","max(emissive*tex.rgb, starMadeFragColor.rgb)");if(n!=="cube.quads13")return e;let t=e.replace(/\bextraAlphVsLayerNoLight\.y\b/g,"layer").replace(/float\s+xIndex\s*=\s*typeI\s*&\s*15\s*;/g,"float xIndex = float(typeI & 15);").replace(/float\s+yIndex\s*=\s*typeI\s*>>\s*4\s*;/g,"float yIndex = float(typeI >> 4);").replace(/\blayer\s*\*\s*0\.25\b/g,"float(layer) * 0.25").replace(/\b(getBlockTexture|sampleMainTextureSheet|sampleNormalTextureSheet)\(layer\b/g,"$1(float(layer)").replace(/pow\(\((64\.0|100\.0)-dist\)\*0\.03125, (3\.2|4\.2)\)/g,"pow(max(0.0, ($1-dist)*0.03125), $2)");return t=t.replace("uniform sampler2DArray cTexNormal;",["uniform sampler2DArray cTexNormal;","uniform int starMadeNormalDebugMode;","uniform float starMadeNormalStrength;"].join(`
`)),t=t.replace("vec3 bump = normalize(texture(cTexNormal, vec3(vTexCoord0.st, layer)).xyz * 2.0 - 1.0);",["vec4 normalTexel = texture(cTexNormal, vec3(vTexCoord0.st, layer));","vec3 normalSample = normalTexel.xyz;","emissionAndShine = normalTexel.a;","vec3 bump = normalSample * 2.0 - 1.0;","bump = normalize(vec3(bump.xy * starMadeNormalStrength, bump.z));"].join(`
    `)),t.includes("vec4 normalTexel = texture(cTexNormal")&&(t=t.replace("vec4 mixTex;",["if(starMadeNormalDebugMode == 1){","    starMadeFragColor = vec4(normalSample, alphMod);","    return;","}","if(starMadeNormalDebugMode == 2){","    starMadeFragColor = vec4(bump * 0.5 + 0.5, alphMod);","    return;","}","","vec4 mixTex;"].join(`
    `)),t=t.replace("vec3 norm = normalDirection;",["if(starMadeNormalDebugMode == 3){","    return normalDirection * 0.5 + 0.5;","}","if(starMadeNormalDebugMode == 4){","    return vec3(max(dot(normalDirection, lightDir), 0.0));","}","","vec3 norm = normalDirection;"].join(`
	`)),t=t.replace("starMadeFragColor = lightedColor;",["starMadeFragColor = lightedColor;","if(starMadeNormalDebugMode >= 3){","    return;","}"].join(`
    `))),t}function Zu(n){let t=/\bvPos\s*=\s*modelViewMatrix\s*\*\s*vec4\s*\(\s*vertexPos\s*,\s*1\.0\s*\)\s*;/.test(n)?"modelMatrix * vec4(vertexPos, 1.0)":"modelMatrix * vec4(position, 1.0)",i=["uniform mat4 starMadeShadowMatrix0;","uniform mat4 starMadeShadowMatrix1;","uniform mat4 starMadeShadowMatrix2;","out vec4 starMadeShadowCoord0;","out vec4 starMadeShadowCoord1;","out vec4 starMadeShadowCoord2;",""].join(`
`),r=[`vec4 starMadeShadowWorldPosition = ${t};`,"	starMadeShadowCoord0 = starMadeShadowMatrix0 * starMadeShadowWorldPosition;","	starMadeShadowCoord1 = starMadeShadowMatrix1 * starMadeShadowWorldPosition;","	starMadeShadowCoord2 = starMadeShadowMatrix2 * starMadeShadowWorldPosition;"].join(`
	`);if(!n.includes("gl_Position"))throw new Error("StarMade cube vertex shader does not expose gl_Position for LOD shadow injection");return i+n.replace(/(gl_Position\s*=\s*[^;]+;)/,`$1
	${r}`)}function hv(){return["uniform sampler2DArray starMadeShadowMapArray;","uniform bool starMadeShadowUseMapArray;","uniform int starMadeShadowMapArrayMode;","uniform sampler2D starMadeShadowMap0;","uniform sampler2D starMadeShadowMap1;","uniform sampler2D starMadeShadowMap2;","uniform vec3 starMadeShadowColor0;","uniform vec3 starMadeShadowColor1;","uniform vec3 starMadeShadowColor2;","uniform float starMadeShadowStrength;","uniform float starMadeShadowBias;","uniform vec2 starMadeShadowTexelSize;","uniform vec2 starMadeShadowTexSize;","uniform vec4 starMadeShadowFarDistances;","uniform int starMadeShadowSplits;","in vec4 starMadeShadowCoord0;","in vec4 starMadeShadowCoord1;","in vec4 starMadeShadowCoord2;","const float starMadeShadowSeam = 0.0001;","const float starMadeShadowSeamMult = 1.0 / (starMadeShadowSeam * 2.0);","int starMadeShadowMinI(int a, int b){","	return a < b ? a : b;","}","int starMadeShadowSplitCount(){","	return max(1, min(3, starMadeShadowSplits));","}","vec4 starMadeShadowCoordForIndex(int index){","	if(index <= 0){ return starMadeShadowCoord0; }","	if(index == 1){ return starMadeShadowCoord1; }","	return starMadeShadowCoord2;","}","float starMadeShadowDepthForIndex(int index, vec2 uv){","	float shadowDepth = 0.0;","	if(starMadeShadowUseMapArray){","		shadowDepth = texture(starMadeShadowMapArray, vec3(uv, float(index))).r;","	}else if(index <= 0){ shadowDepth = texture(starMadeShadowMap0, uv).r; }","	else if(index == 1){ shadowDepth = texture(starMadeShadowMap1, uv).r; }","	else{ shadowDepth = texture(starMadeShadowMap2, uv).r; }","	return shadowDepth;","}","// Compare each texel at its own sample center on the receiver plane. This","// removes slope-dependent self-shadowing without detaching contact shadows.","float starMadeShadowCompare(int index, vec2 uv, float receiverDepth){","    if(any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))){ return 1.0; }","    float storedDepth = starMadeShadowDepthForIndex(index, uv);","    if(storedDepth <= 0.0 || storedDepth >= 1.0){ return 1.0; }","    return receiverDepth - starMadeShadowBias <= storedDepth * 1.0005 ? 1.0 : 0.0;","}","float shad(int index){","    vec4 coord = starMadeShadowCoordForIndex(index);","    vec3 uvz = coord.xyz / max(coord.w, 0.000001);","    // Derivatives must be evaluated before branches on per-fragment coordinates.","    vec3 dx = dFdx(uvz);","    vec3 dy = dFdy(uvz);","    float determinant = dx.x * dy.y - dx.y * dy.x;","    // At grazing incidence the projected receiver collapses to a line.","    // Its depth gradient is undefined; floating-point noise must not become","    // a checkerboard of shadow comparisons on a face with no sun exposure.","    float projectedAreaScale = length(dx.xy) * length(dy.xy);","    if(abs(determinant) <= max(0.00000000000000000001, projectedAreaScale * 0.001)){ return 1.0; }","    vec2 planeGradient = vec2(0.0);","    if(abs(determinant) > 0.00000000000000000001){","        planeGradient = vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / determinant;","    }","    if(coord.w <= 0.0 || any(lessThan(uvz, vec3(0.0))) || any(greaterThan(uvz, vec3(1.0)))){ return 1.0; }","    vec2 texel = max(starMadeShadowTexelSize, vec2(0.0000001));","    // A tent footprint may cross a geometric crease. Its outer sample","    // centers are at most two texels away on either axis; bound the plane","    // extrapolation over that footprint rather than only raster rounding.","    uvz.z -= dot(abs(planeGradient), texel) * 2.0;","    vec2 pixel = uvz.xy / texel - 0.5;","    vec2 base = (floor(pixel) + 0.5) * texel;","    vec2 fraction = fract(pixel);","    // Separable tent PCF: integrate depth comparisons, never raw depth.","    // Four taps per axis cover a continuous two-texel filter radius.","    float visibility = 0.0;","    for(int y = -1; y <= 2; y++){","        for(int x = -1; x <= 2; x++){","            vec2 offset = vec2(float(x), float(y));","            vec2 weight = max(vec2(0.0), vec2(1.0) - abs(offset - fraction) * 0.5);","            vec2 uv = base + offset * texel;","            visibility += weight.x * weight.y * starMadeShadowCompare(index, uv, uvz.z + dot(planeGradient, uv - uvz.xy));","        }","    }","    return visibility * 0.25;","}","vec3 starMadeShadowColorForIndex(int index){","	if(index <= 0){ return starMadeShadowColor0; }","	if(index == 1){ return starMadeShadowColor1; }","	return starMadeShadowColor2;","}","vec3 starMadeBlockSourceShadowVisibility(){","	int splitCount = starMadeShadowSplitCount();","	vec3 weightedVisibility = vec3(0.0);","	vec3 totalColor = vec3(0.0);","	vec3 color0 = starMadeShadowColorForIndex(0);","	weightedVisibility += color0 * shad(0);","	totalColor += color0;","	if(splitCount > 1){","		vec3 color1 = starMadeShadowColorForIndex(1);","		weightedVisibility += color1 * shad(1);","		totalColor += color1;","	}","	if(splitCount > 2){","		vec3 color2 = starMadeShadowColorForIndex(2);","		weightedVisibility += color2 * shad(2);","		totalColor += color2;","	}","	vec3 visibility = vec3(1.0);","	if(totalColor.r > 0.0001){ visibility.r = weightedVisibility.r / totalColor.r; }","	if(totalColor.g > 0.0001){ visibility.g = weightedVisibility.g / totalColor.g; }","	if(totalColor.b > 0.0001){ visibility.b = weightedVisibility.b / totalColor.b; }","	return mix(vec3(1.0), visibility, starMadeShadowStrength);","}","float shadowCoef();","vec3 starMadeShadowVisibility(){","	if(starMadeShadowStrength <= 0.0){ return vec3(1.0); }","	if(starMadeShadowMapArrayMode == 1){","		return starMadeBlockSourceShadowVisibility();","	}","	return vec3(shadowCoef());","}","float shadowCoef(){","	if(starMadeShadowStrength <= 0.0){ return 1.0; }","	if(starMadeShadowMapArrayMode == 1){","		int splitCount = starMadeShadowSplitCount();","		float visibility = shad(0);","		if(splitCount > 1){ visibility += shad(1); }","		if(splitCount > 2){ visibility += shad(2); }","		visibility /= float(splitCount);","		return mix(1.0, visibility, starMadeShadowStrength);","	}","	if(starMadeShadowSplitCount() == 1){ return mix(1.0, shad(0), starMadeShadowStrength); }","	float depth = gl_FragCoord.z;","	int splits = starMadeShadowSplitCount();","	float shadowDepthLimit = splits > 1 ? starMadeShadowFarDistances.z : 0.9983;","	float visibility = 1.0;","	if(splits > 2 && depth > starMadeShadowFarDistances.y - starMadeShadowSeam && depth < starMadeShadowFarDistances.y + starMadeShadowSeam){","		visibility = mix(shad(2), shad(1), ((starMadeShadowFarDistances.y - depth) + starMadeShadowSeam) * starMadeShadowSeamMult);","	}else if(splits > 1 && depth > starMadeShadowFarDistances.x - starMadeShadowSeam && depth < starMadeShadowFarDistances.x + starMadeShadowSeam){","		visibility = mix(shad(1), shad(0), ((starMadeShadowFarDistances.x - depth) + starMadeShadowSeam) * starMadeShadowSeamMult);","	}else{","		int index = splits - 1;","		if(depth < starMadeShadowFarDistances.x){ index = 0; }","		else if(depth < starMadeShadowFarDistances.y){ index = starMadeShadowMinI(1, index); }","		else if(depth < starMadeShadowFarDistances.z){ index = starMadeShadowMinI(2, index); }","		else if(depth < shadowDepthLimit){ index = starMadeShadowMinI(2, index); }","		else{ visibility = 1.0; }","		if(depth < shadowDepthLimit){ visibility = shad(index); }","	}","	return mix(1.0, visibility, starMadeShadowStrength);","}","vec3 starMadeCubeShadowVisibility(vec4 starMadeOcclusion){","	if(starMadeShadowStrength <= 0.0){ return vec3(1.0); }","	vec3 starMadeShadowOcclusion = vec3(starMadeOcclusion.w) * (1.0 - starMadeShadowVisibility());","	return min(vec3(1.0), ((vec3(1.0) - starMadeShadowOcclusion) + vec3(0.17))) * 1.2;","}",""].join(`
`)}function Ku(n){let e=hv();if(!n.includes("starMadeFragColor = lightedColor;"))throw new Error("StarMade cube fragment shader does not expose lightedColor assignment for LOD shadow injection");return e+n.replace("starMadeFragColor = lightedColor;",`starMadeFragColor = lightedColor;
	starMadeFragColor.rgb *= starMadeCubeShadowVisibility(occlusion);`)}var Qa=8,dv=100,w_=(dv+16)**2,fv=8,E_=Qa-1;var pv=.02,ja=[0,1,2,3],mv=["INTATT","shader4","force130"],pr={sunPosition:new R(450,900,0),sunDirection:new R(450,900,0).normalize(),ambient:new R(.45,.45,.45),diffuse:new R(1,1,1),specular:new R(.45,.45,.45),sourceAmbient:new R(.05,.05,.05)};function eh(n={}){let e=n.textureLayers!==void 0||n.normalTextureLayers!==void 0,t=n.normalTextureLayers!==void 0&&n.normalTextureLayers!==null,i=n.normalTextureArray!==void 0&&n.normalTextureArray!==null,r=[...mv];e?t&&r.push("normalmap"):(r.push("texarray"),i&&r.push("normaltexarray","normalmap"));let s=n.alphaDiscard??n.blended??!1;s&&r.push("blended");let o=$u("cube.quads13",{defines:r,lightSourceCount:Qa}),a=Ja(),c=Ja(),l=_v(n,a),u=Zu(Ju(o.vertexSource)),d=Ku(Ju(o.fragmentSource));n.faceLightAtlas&&(u=`in vec2 starMadeFaceLightUv;
out vec2 starMadeFaceLightCoord;
`+u.replace(/void main\(\)\s*\{/,`$&
	starMadeFaceLightCoord = starMadeFaceLightUv;`),d=`uniform sampler2D starMadeFaceLightMap;
in vec2 starMadeFaceLightCoord;
`+d.replace("starMadeFragColor.rgb *= starMadeCubeShadowVisibility(occlusion);",`starMadeFragColor.rgb *= starMadeCubeShadowVisibility(occlusion);
	starMadeFragColor.rgb += mixTex.rgb * texture(starMadeFaceLightMap, starMadeFaceLightCoord).rgb;`));let h=n.blended??!1,m=new hn({name:"StarMadeCubeShaderMaterial:experimental",glslVersion:As,transparent:h,depthWrite:!h,side:n.doubleSided?_n:In,vertexShader:u,fragmentShader:d,uniforms:yv({textureArray:n.textureArray??Qu(),normalTextureArray:n.normalTextureArray??Qu("normal"),mainTexture0:Un(n.textureLayers,0,c),mainTexture1:Un(n.textureLayers,1,c),mainTexture2:Un(n.textureLayers,2,c),mainTexture3:Un(n.textureLayers,3,c),mainTexture7:Un(n.textureLayers,7,c),normalTexture0:Un(n.normalTextureLayers,0,Gr()),normalTexture1:Un(n.normalTextureLayers,1,Gr()),normalTexture2:Un(n.normalTextureLayers,2,Gr()),normalTexture3:Un(n.normalTextureLayers,3,Gr()),normalTexture7:Un(n.normalTextureLayers,7,Gr()),overlayMap:n.overlayMap??Ja(0),shadowMapArray:l.mapArray,shadowUseMapArray:l.useMapArray,shadowMapArrayMode:l.mapArrayMode,shadowMap0:l.maps[0],shadowMatrix0:l.matrices[0],shadowMap1:l.maps[1],shadowMatrix1:l.matrices[1],shadowMap2:l.maps[2],shadowMatrix2:l.matrices[2],shadowColor0:l.colors[0],shadowColor1:l.colors[1],shadowColor2:l.colors[2],shadowStrength:l.strength,shadowBias:l.bias,shadowTexelSize:l.texelSize,shadowTexSize:l.texSize,shadowFarDistances:l.farDistances,shadowSplits:l.splits,selectTime:n.selectTime??0,extraAlpha:n.extraAlpha??(s?1:0),density:n.density??0,animationTime:n.animationTime??0,zNear:n.zNear??.1,zFar:n.zFar??600,uTime:n.uTime??0,spotCount:n.spotCount??0,normalDebugMode:n.normalDebugMode??0,normalStrength:n.normalStrength??1,lightPosition:(n.sun?.position??n.sun?.direction??n.lightPosition??pr.sunPosition).clone(),lightSourceCount:Qa,viewPosition:n.viewPosition??new R(0,0,0)})});if(m.userData.starMadeDefines=o.defines,n.faceLightAtlas){let x=new ni(new Uint8Array(4),1,1,Wt);x.needsUpdate=!0,m.uniforms.starMadeFaceLightMap={value:x},m.defaultAttributeValues.starMadeFaceLightUv=[0,0]}return vv(m),n.sun&&xv(m,n.sun),m}var T_=new R;function gv(n){return{position:n?.position??n?.direction??pr.sunPosition.clone(),ambient:n?.ambient??pr.ambient.clone(),diffuse:n?.diffuse??pr.diffuse.clone(),specular:n?.specular??pr.specular.clone(),sourceAmbient:n?.sourceAmbient??pr.sourceAmbient.clone()}}function xv(n,e){let t=gv(e),i=(o,a)=>{let c=n.uniforms[o];c&&c.value&&typeof c.value.set=="function"&&c.value.set(a.x,a.y,a.z)};i("lightPos",t.position),n.userData.starMadeSunWorldPosition=t.position.toArray(),i("ambient",t.ambient),i("diffuse",t.diffuse),i("specular",t.specular);let r=n.uniforms.starMadeFrontMaterial?.value;r&&(r.ambient?.set?.(t.ambient.x,t.ambient.y,t.ambient.z,1),r.diffuse?.set?.(t.diffuse.x,t.diffuse.y,t.diffuse.z,1),r.specular?.set?.(t.specular.x,t.specular.y,t.specular.z,1));let s=n.uniforms.starMadeLightSources?.value;if(Array.isArray(s)&&s.length>0){let o=s[0];o.position?.set?.(t.position.x,t.position.y,t.position.z,1),o.ambient?.set?.(t.sourceAmbient.x,t.sourceAmbient.y,t.sourceAmbient.z,1),o.diffuse?.set?.(t.diffuse.x,t.diffuse.y,t.diffuse.z,1),o.specular?.set?.(t.specular.x,t.specular.y,t.specular.z,1)}n.uniformsNeedUpdate=!0}function el(n,e){let t=n.userData.starMadeSunWorldPosition,i=n.uniforms.starMadeLightSources?.value?.[0]?.position;return!t||!(i instanceof st)?!1:(i.set(t[0],t[1],t[2],1).applyMatrix4(e),n.uniformsNeedUpdate=!0,!0)}function vv(n){n.userData.starMadeSunWorldPosition=n.uniforms.lightPos.value.toArray(),n.onBeforeRender=function(e,t,i){el(this,i.matrixWorldInverse)}}function yv(n){return ju(n.textureArray),ju(n.normalTextureArray),Nn(n.mainTexture0),Nn(n.mainTexture1),Nn(n.mainTexture2),Nn(n.mainTexture3),Nn(n.mainTexture7),Nn(n.normalTexture0),Nn(n.normalTexture1),Nn(n.normalTexture2),Nn(n.normalTexture3),Nn(n.normalTexture7),{cTex:{value:n.textureArray},cTexNormal:{value:n.normalTextureArray},mainTex0:{value:n.mainTexture0},mainTex1:{value:n.mainTexture1},mainTex2:{value:n.mainTexture2},mainTex3:{value:n.mainTexture3},mainTex7:{value:n.mainTexture7},normalTex0:{value:n.normalTexture0},normalTex1:{value:n.normalTexture1},normalTex2:{value:n.normalTexture2},normalTex3:{value:n.normalTexture3},normalTex7:{value:n.normalTexture7},overlayTex:{value:n.overlayMap},starMadeShadowMapArray:{value:n.shadowMapArray},starMadeShadowUseMapArray:{value:n.shadowUseMapArray},starMadeShadowMapArrayMode:{value:n.shadowMapArrayMode},starMadeShadowMap0:{value:n.shadowMap0},starMadeShadowMatrix0:{value:n.shadowMatrix0},starMadeShadowMap1:{value:n.shadowMap1},starMadeShadowMatrix1:{value:n.shadowMatrix1},starMadeShadowMap2:{value:n.shadowMap2},starMadeShadowMatrix2:{value:n.shadowMatrix2},starMadeShadowColor0:{value:n.shadowColor0},starMadeShadowColor1:{value:n.shadowColor1},starMadeShadowColor2:{value:n.shadowColor2},starMadeShadowStrength:{value:n.shadowStrength},starMadeShadowBias:{value:n.shadowBias},starMadeShadowTexelSize:{value:n.shadowTexelSize},starMadeShadowTexSize:{value:n.shadowTexSize},starMadeShadowFarDistances:{value:n.shadowFarDistances},starMadeShadowSplits:{value:n.shadowSplits},animationTime:{value:n.animationTime},zNear:{value:n.zNear},zFar:{value:n.zFar},uTime:{value:n.uTime},allLight:{value:0},ambient:{value:new R(.45,.45,.45)},binormals:{value:Tv()},daa:{value:new R(1.4,1.4,1.4)},density:{value:n.density},diffuse:{value:new R(1,1,1)},dsa:{value:new R(2.2,2.2,1.6)},extraAlpha:{value:n.extraAlpha},lightPos:{value:n.lightPosition},lodThreshold:{value:100},normals:{value:wv()},quadPosMark:{value:Av()},selectTime:{value:n.selectTime},shift:{value:new R(0,0,0)},specular:{value:new R(.45,.45,.45)},spotCount:{value:n.spotCount},starMadeNormalDebugMode:{value:n.normalDebugMode},starMadeNormalStrength:{value:n.normalStrength},starMadeFrontLightModelProduct:{value:{sceneColor:new st(0,0,0,1)}},starMadeFrontMaterial:{value:{emission:new st(0,0,0,1),ambient:new st(.45,.45,.45,1),diffuse:new st(1,1,1,1),specular:new st(.45,.45,.45,1),shininess:30}},starMadeLightSources:{value:Cv(n.lightPosition,n.lightSourceCount)},tangents:{value:Ev()},v_inv:{value:new Ke},viewPos:{value:n.viewPosition},zo:{value:new st(0,0,0,1)}}}function _v(n,e){let t=n.shadowParams;return{mapArray:t?.mapArray??bv(),useMapArray:t?.mapArray!==void 0&&t.mapArray!==null,mapArrayMode:t?.mapArrayMode==="blockSources"?1:0,maps:[t?.maps?.[0]??n.lodShadowMap??e,t?.maps?.[1]??n.lodShadowMap1??e,t?.maps?.[2]??n.lodShadowMap2??e],matrices:[t?.matrices?.[0]??n.lodShadowMatrix??new Ke,t?.matrices?.[1]??n.lodShadowMatrix1??new Ke,t?.matrices?.[2]??n.lodShadowMatrix2??new Ke],colors:[t?.colors?.[0]?.clone()??new R(1,1,1),t?.colors?.[1]?.clone()??new R(1,1,1),t?.colors?.[2]?.clone()??new R(1,1,1)],strength:t?.strength??n.lodShadowStrength??0,bias:t?.bias??n.lodShadowBias??1e-5,texelSize:t?.texelSize??n.lodShadowTexelSize??new Ue(1/1024,1/1024),texSize:t?.texSize??Mv(t?.texelSize??n.lodShadowTexelSize),farDistances:t?.farDistances??new st(.3333,.6666,.9983,1),splits:Math.max(1,Math.min(3,Math.trunc(t?.splits??3)))}}function Mv(n){let e=n?.y??n?.x??.0009765625;return new Ue(e>0?1/e:1024,e>0?e:1/1024)}function ju(n){n.colorSpace=Dt,n.wrapS=Pn,n.wrapT=Pn,n.magFilter=bt,n.minFilter=Ft,n.generateMipmaps=!0,n.needsUpdate=!0}function Nn(n){n.colorSpace=Dt,n.wrapS=Pn,n.wrapT=Pn,n.magFilter=bt,n.minFilter=Ft,(n instanceof ni||Sv(n.image))&&(n.needsUpdate=!0)}function Sv(n){let e=n;return e?e.data!==void 0?!0:typeof e.width=="number"&&typeof e.height=="number"?e.width>0&&e.height>0&&e.complete!==!1:!0:!1}function Ju(n){return n.replace(/^\s*#version\s+300\s+es\s*\n/,"")}function Ja(n=255){let e=new ni(new Uint8Array([255,255,255,n]),1,1,Wt,ln);return e.magFilter=vt,e.minFilter=vt,e.needsUpdate=!0,e}function bv(){let n=new mi(new Uint8Array([255,255,255,255,255,255,255,255,255,255,255,255]),1,1,3);return n.format=Wt,n.type=ln,n.colorSpace=Dt,n.magFilter=vt,n.minFilter=vt,n.needsUpdate=!0,n}function Un(n,e,t){return n?.get(e)??t}function Gr(){let n=new ni(new Uint8Array([128,128,255,0]),1,1,Wt,ln);return n.colorSpace=Dt,n.magFilter=vt,n.minFilter=vt,n.needsUpdate=!0,n}function Qu(n="color"){let e=new Uint8Array(4*ja.length);for(let i=0;i<ja.length;i++){let r=i*4;n==="normal"?(e[r]=128,e[r+1]=128,e[r+2]=255,e[r+3]=0):(e[r]=255,e[r+1]=255,e[r+2]=255,e[r+3]=255)}let t=new mi(e,1,1,ja.length);return t.format=Wt,t.type=ln,t.colorSpace=Dt,t.wrapS=Pn,t.wrapT=Pn,t.magFilter=vt,t.minFilter=vt,t.needsUpdate=!0,t}function wv(){return[new R(0,0,0),new R(0,0,1),new R(0,0,-1),new R(0,1,0),new R(0,-1,0),new R(1,0,0),new R(-1,0,0)]}function Ev(){return[new R(0,0,0),new R(-1,0,0),new R(1,0,0),new R(1,0,0),new R(1,0,0),new R(0,0,1),new R(0,0,-1)]}function Tv(){return[new R(0,0,0),new R(0,1,0),new R(0,1,0),new R(0,0,1),new R(0,0,-1),new R(0,1,0),new R(0,1,0)]}function Av(){return[new R(2,4,0),new R(2,4,0),new R(4,0,2),new R(4,0,2),new R(0,4,2),new R(0,4,2)]}function Cv(n,e=fv){return Array.from({length:e},(t,i)=>({ambient:new st(.05,.05,.05,1),diffuse:new st(i===0?1:0,i===0?1:0,i===0?1:0,1),specular:new st(i===0?.45:0,i===0?.45:0,i===0?.45:0,1),position:new st(n.x,n.y,n.z,1),halfVector:new st(0,0,1,0),spotDirection:new R(0,0,-1),spotExponent:0,spotCutoff:180,spotCosCutoff:-1,constantAttenuation:1,linearAttenuation:0,quadraticAttenuation:i===0?0:pv}))}function th(n,e){let t=n.uniforms;if(t.uTime&&(t.uTime.value+=e),t.animationTime){let i=n.userData,s=(i._animAccum??0)+e;i._animAccum=s;let o=.5;if(s>o){i._animAccum=s-o;let a=4;t.animationTime.value=Math.floor(t.animationTime.value+1)%a}}}function nh(n,e,t){let i=n.uniforms;i.zNear&&(i.zNear.value=e),i.zFar&&(i.zFar.value=t)}function ih(n,e){let t=n.uniforms;t.allLight&&(t.allLight.value=e,n.uniformsNeedUpdate=!0)}function rh(n,e,t){let i=n.uniforms;i.v_inv?.value instanceof Ke&&i.v_inv.value.multiplyMatrices(t,e)}function tl(n){let e=fr["data/shader/scanline/scanline.frag.glsl"];if(!e)throw Error("Missing native display scanline shader source");let t=e.replace(/^\s*#version[^\n]*/m,"").replace(/varying\s+vec4\s+tCol\s*;/,"const vec4 tCol = vec4(1.0);").replace(/gl_TexCoord\[0\]/g,"vec4(vMapUv,0.0,1.0)").replace(/\brand\b/g,"starMadeDisplayRand").replace(/gl_FragColor/g,"smDisplayColor").replace(/void\s+main\s*\(\s*\)\s*\{/,"vec4 starMadeDisplayScanline() { vec4 smDisplayColor;").replace(/}\s*$/,"return smDisplayColor; }"),i={uTime:{value:0},smDisplayHolographic:{value:!0},uDiffuseTexture:{value:n.map}};return n.onBeforeCompile=r=>{Object.assign(r.uniforms,i),r.fragmentShader=r.fragmentShader.replace("void main() {",t+`
uniform bool smDisplayHolographic;
void main() {`).replace("#include <map_fragment>",`if (smDisplayHolographic) { diffuseColor *= starMadeDisplayScanline(); } else {
#include <map_fragment>
}`)},n.customProgramCacheKey=()=>"starmade-display-scanline:"+t,i}function Rv(n,e){if(!n.every(t=>Number.isInteger(t)&&t+16>=-32768&&t+16<=32767)||!Number.isInteger(e)||e<0||e>5)throw Error("Invalid display coordinate/orientation");return(BigInt(e)<<48n|n.reduce((t,i,r)=>t|(BigInt(i+16)&65535n)<<BigInt(r*16),0n)).toString()}function sh(n,e=()=>{},t=()=>{}){let i=n??"loading...",r=16777215,s=15,o=!1,a=[0,0,0],c=[0,0,0],l=!0,u="blue",d=!0,h=[],m=!1,x=p=>{if(m||h.length>=32)return;m=/\[password\]/i.test(p);let f=m?"":p.replace(/\[([^\[\]]+)\]/g,(w,M)=>{let E=M.toLowerCase();return E.startsWith("set:")||E.startsWith("unset:")?"":E.startsWith("var:")?t(M.slice(4).trim().toLowerCase())??"":e(E)??w});h.push({text:f,color:r,fontSize:s,bold:o})},g=p=>{if(!p.trim()||!Number.isFinite(Number(p)))throw Error("Invalid numeric style");return Number(p)};try{let p=0;for(let f of i.matchAll(/<style>(.*?)<\/style>/gi)){f.index>p&&x(i.slice(p,f.index));for(let w of f[1].split(",")){let M=w.split("=");if(M.length!==2)continue;let[E,N]=M;switch(E.toLowerCase()){case"c":case"color":{if(!/^[+-]?(?:#[\da-f]+|0x[\da-f]+|\d+)$/i.test(N))throw Error("Invalid color");let A=N.startsWith("-")?-1:1,T=N.replace(/^[+-]/,""),P=A*(T.startsWith("#")?parseInt(T.slice(1),16):/^0x/i.test(T)?parseInt(T.slice(2),16):/^0\d/.test(T)?parseInt(T,8):Number(T));if(!Number.isInteger(P)||P<-2147483648||P>2147483647||/^0[0-9]*[89]/.test(T))throw Error("Invalid color");r=P&16777215;break}case"f":case"font":{let A=Number(N);if(!/^[+-]?\d+$/.test(N)||A<-2147483648||A>2147483647)throw Error("Invalid font");s=[16,18,20,24,30,40,70,100,300][A]??15,o=A>=0&&A<=8;break}case"o":case"offset":case"p":case"pos":case"position":{let A=N.split(":");A.length===3&&(a=A.map(T=>Math.max(-10,Math.min(10,g(T)))));break}case"r":case"rot":case"rotation":{let A=N.split(":");A.length===3?c=A.map(g):A.length===1&&(c=[0,0,g(N)]);break}case"h":case"holo":case"holographic":l=N.toLowerCase()==="true";break;case"bg":case"background":N.toLowerCase()==="true"?d=!0:N.toLowerCase()==="false"?d=!1:["blue","red","green","yellow","purple"].includes(N.toLowerCase())&&(u=N.toLowerCase())}}p=f.index+f[0].length,i[p]===`
`&&p++}return p<i.length&&x(i.slice(p)),h.length||x(i),{...h[0],text:h.map(f=>f.text).join(""),segments:h,offset:a,rotation:c,holographic:l,background:u,drawBackground:d,error:!1}}catch{let p={text:"style error!",color:16777215,fontSize:15,bold:!1};return{...p,segments:[p],offset:[0,0,0],rotation:[0,0,0],holographic:!0,background:"blue",drawBackground:!0,error:!0}}}function oh(n,e,t=[0,0,0]){if(Rv(n,e),!t.every(Number.isFinite))throw Error("Invalid display offset");let[i,r,s]=[.51+t[0],.51+t[1],.5+t[2]],o=[[-s,r,i],[s,r,-i],[s,i,r],[-s,-i,r],[-i,r,-s],[i,r,s]],a=[new Ke().makeRotationY(Math.PI),new Ke,new Ke().makeRotationX(Math.PI/2),new Ke().makeRotationY(Math.PI).multiply(new Ke().makeRotationX(-Math.PI/2)),new Ke().makeRotationY(Math.PI/2),new Ke().makeRotationY(-Math.PI/2)][e];return a.setPosition(...n.map((c,l)=>c+o[e][l])),a.multiply(new Ke().makeScale(-.00395,-.00395,-.00395))}function ah(n,e,t){let i=new ar(n,e).translate(n/2,e/2,0),r=i.getAttribute("uv");for(let s=0;s<r.count;s++)r.setY(s,1-r.getY(s));return new Nt(i,t)}function nl(n){let e=n.maxTextDistance??500;if(!Number.isFinite(e)||e<0)throw Error("Invalid display text distance");let t=n.createCanvas(),i=t.getContext("2d");if(!i)throw Error("Display panel needs a 2D canvas context");let r=i,s=new an;s.name="StarMade display 479",s.matrixAutoUpdate=!1;let o=new ti({map:n.background,transparent:!0,depthTest:!0,depthWrite:!1,toneMapped:!1}),a=ah(256,256,o);s.add(a);let c=new ks(t);c.colorSpace=Jt;let l=new ti({map:c,transparent:!0,depthTest:!0,depthWrite:!1,toneMapped:!1}),u=ah(1,1,l);u.position.set(7,7,.1),u.renderOrder=1;let d=new an;d.add(u),s.add(d);let h,m,x="",g=n.text,p=!1;function f(...T){if(p)throw Error("Display panel disposed");g=T.length?T[0]:g;let P=sh(g,G=>n.values?.resolve(G)??n.resolveToken?.(G),G=>n.values?.resolveVariable?.(G)??n.resolveVariable?.(G)),S=JSON.stringify(P);if(S===x)return!1;if(P.text.length>16384)throw Error("Display text exceeds 16384 characters");let y=P.background==="blue"?n.background:n.backgrounds?.[P.background];if(P.drawBackground&&!y)throw Error("Missing native display background: "+P.background);let L=1,W=0,D=P.segments.filter(G=>G.text.length>0).map(G=>{let ee=`${G.bold?"bold ":""}${G.fontSize}px "${n.fontFamily}"`;r.font=ee;let U=G.text.split(`
`),z=r.measureText("Mg"),B=Math.ceil(z.fontBoundingBoxAscent+z.fontBoundingBoxDescent);if(!Number.isFinite(B)||B<=0)throw Error("Invalid display canvas dimensions");L=Math.max(L,Math.ceil(Math.max(...U.map(te=>r.measureText(te).width)))+2);let J=W;return W+=B*U.length,{segment:G,font:ee,lines:U,metrics:z,lineHeight:B,y:J}});if(W=Math.max(1,W)+2,!Number.isFinite(L)||L>4096||W>4096)throw Error("Display canvas dimensions exceed supported limits");c.dispose(),t.width=L*2,t.height=W*2,r.scale(2,2),r.textBaseline="alphabetic",r.strokeStyle="#000000",r.lineWidth=1;for(let{segment:G,font:ee,lines:U,metrics:z,lineHeight:B,y:J}of D)r.font=ee,r.fillStyle="#"+[16,8,0].map(te=>Math.round((G.color>>te&255)*250/255).toString(16).padStart(2,"0")).join(""),U.forEach((te,ie)=>{let xe=J+z.fontBoundingBoxAscent+ie*B+1;r.strokeText(te,1,xe),r.fillText(te,1,xe)});return a.visible=P.drawBackground,o.map=y??n.background,h.uDiffuseTexture.value=o.map,h.smDisplayHolographic.value=m.smDisplayHolographic.value=P.holographic,d.rotation.set(...P.rotation.map(G=>G*Math.PI/180)),u.scale.set(L,W,1),c.needsUpdate=!0,s.matrix.copy(oh(n.position,n.orientation,P.offset)),s.matrixWorldNeedsUpdate=!0,x=S,!0}function w(T){if(p)throw Error("Display panel disposed");if(!Number.isFinite(T)||T<0)throw Error("Invalid display time");h.uTime.value+=T*2,m.uTime.value=h.uTime.value}let M=new R,E=new R;function N(T){s.getWorldPosition(M),T.getWorldPosition(E),u.visible=M.distanceTo(E)<=e}function A(){p||(p=!0,s.removeFromParent(),a.geometry.dispose(),u.geometry.dispose(),o.dispose(),l.dispose(),c.dispose())}try{h=tl(o),m=tl(l),f()}catch(T){throw A(),T}return{root:s,background:a,text:u,texture:c,update:f,updateTime:w,updateVisibility:N,dispose:A}}function lh(n,e){return[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]]}function ch(n,e){let t=Math.hypot(...n);return t===0?[...e]:n.map(i=>i/t)}function uh(n,e){if(!n||!e||![n.x,n.y,n.z,e.x,e.y,e.z].every(Number.isFinite))throw new TypeError("Finite connection endpoints are required");let t=[e.x-n.x,e.y-n.y,e.z-n.z];if(Math.hypot(...t)===0)throw new RangeError("Coincident connection endpoints");let i=ch(lh([.1,0,0],t),[0,1,0]),r=ch(lh(i,t),[1,0,0]),s=Array.from({length:8},(u,d)=>{let h=d*Math.PI/4,m=-.1*Math.sin(h),x=.1*Math.cos(h);return r.map((g,p)=>g*m+i[p]*x)}),o=[],a=[],c=[],l=[];for(let u=0;u<8;u++){let d=(u+1)%8;for(let[m,x,g]of[[u,n,0],[d,n,0],[d,e,1],[u,e,1]]){let p=s[m],f=x;o.push(f.x+p[0],f.y+p[1],f.z+p[2]),a.push(...p),c.push(g,m/8)}let h=u*4;l.push(h,h+1,h+2,h,h+2,h+3)}return{positions:o,normals:a,uvs:c,indices:l}}function hh(n,e,t,i){return!n||!e||!t?.drawLogicConnection||!i?.drawLogicConnection?!1:Math.abs(n.position.x-e.position.x)+Math.abs(n.position.y-e.position.y)+Math.abs(n.position.z-e.position.z)>1}async function il(n){let e=await fetch(n);if(!e.ok)throw new Error(`Native resource HTTP ${e.status}: ${n}`);return e}async function Pv({mount:n,manifest:e,onSelect:t,onInfo:i,onError:r,onAction:s=()=>{},onHover:o=()=>{},onInspectPlacement:a=()=>({valid:!1,message:"Placement validation is unavailable."}),onCatalogue:c=()=>{}}){let l=new Set,u=[],d=null,h=!1,m=0,x=null,g=null,p=!1,f=0,w=!1,M=0,E=null,N=[],A=[],T=null,P=null,S=null,y=!0,L={rendered:0,shaderErrors:[],nativeBlocks:0,connections:0,displays:0,geometryBuilds:0,connectionBuilds:0,panelBuilds:0},W=new Map,D=new Map,G=new Map,ee="",U=new Or;U.background=new Ze(921879);let z=new Gt(45,1,.05,2e3);z.position.set(.55,.38,1);let B={mode:"all",rails:!1,ghost:!1},J=5,te=new an,ie=document.createElement("output");ie.className="move-delta",U.add(te);function xe(){for(let O of te.children)O.dispose();te.clear()}let re=new Map,F=new Map,X=new an;U.add(X);let q=null,j="select",me=405,Se=0,k=0,Oe=null,ye=null,Pe=null,Ie="",He=Wa,De=[],Ee=null,nt=new Map,C=new Ys,_=new Ue,Z,ne,ae,se,Ae=[],pe=[],ue=new to(5),Fe=0,he=0,be=null,Be=null,Te=!1,fe=()=>{q=null,ue.cancel(),be=null,Te=!1,V(),v()},ke=()=>{Be=null,fe()},qe=O=>(l.add(O),O);function ot(){if(!h){h=!0,w=!1,window.removeEventListener("blur",ke),cancelAnimationFrame(m),x?.disconnect(),g?.dispose(),Ge(),v(),Pe&&(Pe.geometry.dispose(),Pe.material.dispose());for(let O of l)O.dispose?.();l.clear();for(let O of u)document.fonts.delete(O);V(),d?.dispose(),d?.forceContextLoss(),n.replaceChildren()}}function Ge(){xe(),E=null,N=[],A=[];for(let O of F.values())O.dispose();F.clear(),G.clear(),D.clear(),ee="";for(let O of re.values())O.removeFromParent();re.clear();for(let O of W.values())O.dispose();W.clear();for(let O of[...X.children])O.removeFromParent(),O.geometry.dispose();for(let O of nt.values())O.removeFromParent(),O.geometry.dispose(),O.material.dispose();nt.clear()}function v(){f=3,Oe&&(Oe.removeFromParent(),Oe.geometry.dispose(),Oe=null),ye&&(ye.removeFromParent(),ye.geometry.dispose(),ye.material.dispose(),ye=null),Ie=""}function V(){if(Ee){for(let O of Ee.members)O.mesh.position.copy(O.origin),O.panel&&(O.panel.root.visible=!0);te.visible=!0;for(let O of nt.values())O.visible=O.userData.shown;ie.textContent="",Ee=null,g.enabled=!0,X.visible=y,d.domElement.style.cursor=j==="select"?"grab":"crosshair"}}try{let pn=function(){if(h||!d)return;let I=Math.max(1,n.clientWidth),K=Math.max(1,n.clientHeight);d.setSize(I,K,!1),z.aspect=I/K,z.isOrthographicCamera&&(z.top=J,z.bottom=-J,z.right=J*z.aspect,z.left=-z.right),z.updateProjectionMatrix(),Te=!0},Ti=function(I,K=j){let ce=d.domElement.getBoundingClientRect();if(!P||!ce.width||!ce.height||I.clientX<ce.left||I.clientX>ce.right||I.clientY<ce.top||I.clientY>ce.bottom)return null;_.set((I.clientX-ce.left)/ce.width*2-1,-(I.clientY-ce.top)/ce.height*2+1),U.updateMatrixWorld(!0),z.updateMatrixWorld(),C.setFromCamera(_,z);let le=K==="place"?[...re.values()]:[...re.values(),...[...F.values()].map(ze=>ze.root)],Re=C.intersectObjects(le.filter(ze=>ze.visible),!0).find(ze=>ze.object.userData.blockId);if(Re){let ze=Re.object.userData.blockId,Le=P.block(ze);if(K!=="place")return{blockId:ze,position:Le.position};let Xe=Re.face?.normal?.clone().transformDirection(Re.object.matrixWorld);return!Xe||Math.max(Math.abs(Xe.x),Math.abs(Xe.y),Math.abs(Xe.z))<.999?null:{blockId:ze,position:{x:Le.position.x+Math.round(Xe.x),y:Le.position.y+Math.round(Xe.y),z:Le.position.z+Math.round(Xe.z)}}}if(K!=="place")return null;let _e=C.ray.intersectPlane(new Qt(new R(0,1,0),-(k-.5)),new R);return _e?{blockId:null,position:{x:Math.floor(_e.x+.5),y:k,z:Math.floor(_e.z+.5)}}:null},Ai=function(I){if(!P||j!=="place"){v();return}b(Ti(I))},b=function(I){let K=JSON.stringify([I?.position,me,Se]);if(K===Ie)return;if(v(),Ie=K,!I){o("Aim at an axis-aligned block face or the construction plane.");return}let ce=a(I.position),le=Z.get(me);if(!ce.valid){o(ce.message);return}if(!le){o("The selected type is absent from the installed BlockConfig.");return}if(le.blockStyle<0||le.blockStyle>6||![le.lodShape,le.lodShapeActive].every(_e=>!_e||/^[012]$/.test(_e))){o("This native model is outside the current renderer profile.");return}let Re=[6,12,24,6,8,8,24][le.blockStyle];if(Se>=Re){o(`This block style accepts orientation indices 0\u2013${Re-1}. Nothing was placed.`);return}try{let _e=Mr(le),ze=Ha({block:_e,starMadeAtlasLayout:ae,orientation:Se,active:!1,light:[0,0,0],hitPoints:0});Oe=new Nt(ze,ne[_e.transparent?1:0]),Oe.position.set(I.position.x,I.position.y,I.position.z),U.add(Oe),ye=new Si(new jt(Oe.position.clone().addScalar(-.54),Oe.position.clone().addScalar(.54)),15646848),U.add(ye),o(`Place #${me} at (${I.position.x}, ${I.position.y}, ${I.position.z}) \u2014 ${q?"Enter":"click"} to commit`)}catch(_e){v(),o(_e.message)}},H=function(I,K,ce){let le=Tt.getBoundingClientRect();_.set((I.clientX-le.left)/le.width*2-1,-(I.clientY-le.top)/le.height*2+1),z.updateMatrixWorld(),C.setFromCamera(_,z);let Re=K?new R(z.position.x-g.target.x,0,z.position.z-g.target.z).normalize():new R(0,1,0),_e=new Qt().setFromNormalAndCoplanarPoint(Re,new R(ce.x,ce.y,ce.z));return C.ray.intersectPlane(_e,new R)},Q=function(){f=3;let{position:I,original:K,members:ce,valid:le}=Ee,Re=new R(I.x-K.x,I.y-K.y,I.z-K.z),_e=new jt;for(let Le of ce)Le.mesh.position.copy(Le.origin).add(Re),_e.expandByPoint(Le.mesh.position),Le.panel&&(Le.panel.root.visible=!1);te.visible=!1,X.visible=!1;for(let Le of nt.values())Le.visible=!1;ye||(ye=new Si(new jt),U.add(ye),ye.material.depthTest=!1,ye.renderOrder=10),ye.box.copy(_e.expandByScalar(.54));let ze=Ga[document.body.dataset.vision];ye.material.color.set(ze?le?ze.on:ze.off:le?6739617:15759480),Tt.style.cursor=le?"grabbing":"not-allowed",ie.textContent=`${ce.length} selected   \xB7   \u0394 XYZ   ${Re.toArray().join("  \xB7  ")}   |   ${Re.length().toFixed(2)} blocks${le?"":" \xB7 Blocked"}`,o(`${Ee.vertical?"Y":"X/Z"} (${I.x}, ${I.y}, ${I.z}) \u2014 ${Ee.valid?"release to move \xB7 Esc to cancel":"position unavailable"}`)},$=function({mode:I="select",type:K=405,orientation:ce=0,layer:le=0}={}){if(!["select","place","erase","connect","disconnect"].includes(I))throw new Error("Unknown construction tool");if(!Number.isInteger(K)||K<0||K>8191||!Number.isInteger(ce)||ce<0||ce>23||!Number.isInteger(le)||le<-32768||le>32767)throw new Error("Invalid construction tool settings");let Re=I==="place"&&K===me&&le===k?q:null;j=I,me=K,Se=ce,k=le,Fe++,fe(),Re&&(q=Re,b({position:q})),g.mouseButtons.LEFT=bn.ROTATE,g.mouseButtons.RIGHT=bn.ROTATE,g.mouseButtons.MIDDLE=bn.PAN,d.domElement.style.cursor=I==="select"?"grab":"crosshair",Te=!0,ge()},ge=function(){let I=2**Math.ceil(Math.log2(Math.max(128,z.position.distanceTo(g.target)*4)));(!Pe||Pe.userData.size!==I)&&(Pe&&(Pe.removeFromParent(),Pe.geometry.dispose(),Pe.material.dispose()),Pe=Au(I),Pe.userData.size=I,U.add(Pe));let K=I/4;Pe.visible=z.position.y>=g.target.y-1e-6,Pe.position.set(Math.round(g.target.x/K)*K,k-.5,Math.round(g.target.z/K)*K)},we=function(){if(!(h||!w))try{let I=performance.now(),K=M?Math.min((I-M)/1e3,.1):0;if(M=I,Ee||g.update(),Te&&(f=3),!f&&!p&&!F.size){m=requestAnimationFrame(we);return}f=Math.max(0,f-1),ge(),z.updateMatrixWorld(),Te&&!ue.pending&&(Te=!1,Be&&j==="place"&&Ai(Be));for(let Re of ne)th(Re,K),rh(Re,z.matrixWorldInverse,z.projectionMatrix),nh(Re,z.near,z.far),el(Re,z.matrixWorldInverse);for(let[Re,_e]of F)_e.updateTime(K),_e.updateVisibility(z),_e.root.visible&&=re.get(Re).visible;let ce=new Ke().extractRotation(z.matrixWorldInverse),le=new Ke().makeScale(1,-1,1);n.parentElement.style.setProperty("--cube-view","matrix3d("+ce.premultiply(le).multiply(le).elements.join(",")+")"),d.render(U,z),L.rendered++,n.dataset.frames=String(L.rendered),L.shaderErrors.length||(m=requestAnimationFrame(we))}catch(I){w=!1,fe(),r(I)}},Ce=function(I,K=I?[I]:[],ce=!1){let le=Ga[document.body.dataset.vision]??Wa;if(!ce&&le===He&&I===T&&K.length===De.length&&K.every((_e,ze)=>_e===De[ze]))return;He=le,f=3,T=I,De=[...K];let Re=Xa(A,De);for(let[_e,ze]of nt)(!Re.has(_e)||!re.has(_e))&&(ze.removeFromParent(),ze.geometry.dispose(),ze.material.dispose(),nt.delete(_e));for(let[_e,ze]of Re){let Le=re.get(_e);if(!Le)continue;let Xe=nt.get(_e);Xe||(Xe=new Si(new jt,15646848),nt.set(_e,Xe),U.add(Xe)),Xe.box.set(Le.position.clone().addScalar(-.53),Le.position.clone().addScalar(.53)),Xe.userData.shown=Le.visible,Xe.visible=Le.visible,Xe.material.color.set(He[ze])}},Ne=function(I){fe(),B=I,xe(),L.shown=L.ghosts=L.arrows=0;for(let K of N){let ce=re.get(K.id),le=K.position[B.axis]-B.level,Re=B.mode==="all"||le===0||B.mode==="below"&&le<0||B.mode==="above"&&le>0;if(ce.visible=Re&&(!B.logic||rl(Z.get(K.type),"logic")),F.has(K.id)&&(F.get(K.id).root.visible=ce.visible),ce.visible){if(L.shown++,B.rails&&K.type===662&&K.orientation<24){let _e=new R(...al(K.orientation).vector),ze=new $s(_e,ce.position.clone().addScaledVector(_e,-.35),.8,16763766,.3,.22);for(let Le of ze.children)Le.material.depthTest=!1,Le.renderOrder=10;te.add(ze),L.arrows++}}else if(B.ghost){let _e=new Si(new jt(ce.position.clone().addScalar(-.49),ce.position.clone().addScalar(.49)),6338815);_e.material.transparent=!0,_e.material.opacity=.19,_e.material.depthWrite=!1,te.add(_e),L.ghosts++}}for(let K of X.children)K.visible=K.userData.ends.every(ce=>re.get(ce).visible);Ce(T,De,!0),Te=!0,n.dataset.section=B.mode,n.dataset.shown=String(L.shown)},Ve=function(){return{position:z.position.toArray(),target:g.target.toArray(),zoom:z.zoom,orthographic:!!z.isOrthographicCamera,span:J}},Ye=function(I){$e(I.orthographic?"+z":"iso"),J=I.span,z.zoom=I.zoom,g.target.fromArray(I.target),z.position.fromArray(I.position),pn(),g.update(),z.updateMatrixWorld(),f=3},$e=function(I){fe(),g.enableDamping=!1,g.update();let K=z.position.distanceTo(g.target),ce=z.zoom;z.isPerspectiveCamera&&(J=K*Math.tan(Hr.degToRad(z.fov/2))),I==="iso"?(z=new Gt(45,1,.05,2e3),z.position.set(.55,.38,1).setLength(K).add(g.target)):(z=new xi(-1,1,1,-1,.05,2e3),z.position.copy(g.target),z.position[I[1]]+=I[0]==="+"?K:-K,z.zoom=ce),g.object=z,pn(),g.update(),g.enableDamping=!0,z.updateMatrixWorld(),ge(),f=3},xt=function(I=null){let K=new Set(Array.isArray(I)?I:[I]),ce=[...re.values()].filter(tt=>tt.visible),le=ce.filter(tt=>K.has(tt.userData.blockId)),Re=le.length?le:ce,_e=new jt;for(let tt of Re)_e.expandByPoint(tt.position.clone().addScalar(-.5)),_e.expandByPoint(tt.position.clone().addScalar(.5));let ze=P?.snapshot().bounds,Le=_e.isEmpty()?new R(Math.min(2,(ze?.max.x-ze?.min.x||0)/2),k-.5,Math.min(2,(ze?.max.z-ze?.min.z||0)/2)):_e.getCenter(new R),Xe=_e.isEmpty()?new R(6,1,6):_e.getSize(new R);if(z.isOrthographicCamera){let tt=z.position.clone().sub(g.target).normalize();z.lookAt(g.target);let dt=new jt(Xe.clone().multiplyScalar(-.5),Xe.clone().multiplyScalar(.5)).applyMatrix4(new Ke().makeRotationFromQuaternion(z.quaternion.clone().invert())).getSize(new R);J=.64*Math.max(dt.x/z.aspect,dt.y),z.zoom=1,pn(),g.target.copy(Le),z.position.copy(Le).addScaledVector(tt,Math.max(3,dt.z+2)),g.update(),z.updateMatrixWorld();return}let Me=Math.max(Xe.x/Math.max(z.aspect,.1),Xe.y,Xe.z,1)/Math.tan(Hr.degToRad(z.fov/2))*.85,at=z.position.clone().sub(g.target);at.lengthSq()<1e-10&&at.set(.55,.38,1),g.target.copy(Le),z.position.copy(Le).add(at.normalize().multiplyScalar(Math.max(3,Me))),g.update(),z.updateMatrixWorld()},Pt=function(I,K){if(h)throw new Error("Native view is disposed");if(L.shaderErrors.length)throw new Error("Native shader failure; reload assets before rendering again.");P!==I&&(Fe++,fe()),P=I,S=K;let ce=E!==P,le=ce?P.snapshot().blocks:N;if(le.length>1e4)throw new Error("Native view currently supports up to 10,000 blocks per scene");let Re=new Map((S?.states??[]).map(Le=>[Le.blockId,Le])),_e=Le=>Re.get(Le.id)?.active??Le.active,ze=ce?le:le.filter(Le=>re.get(Le.id).userData.active!==_e(Le));if(ce||ze.length){let Le=new Map;for(let Me of ze){let at=Z.get(Me.type);if(!at)throw new Error("Native BlockConfig has no type "+Me.type);if(at.blockStyle<0||at.blockStyle>6||![at.lodShape,at.lodShapeActive].every(ft=>!ft||/^[012]$/.test(ft)))throw new Error(`Block ${Me.type} requires a detailed native model not supported by this circuit view; no placeholder was drawn.`);let tt=Mr(at),dt=Re.get(Me.id)?.active??Me.active;for(let ft=0;ft<6;ft++)if(!qt.has(Math.floor(Pi(tt,ft,Me.orientation,dt)/256)))throw new Error("Missing native texture sheet for block "+Me.type);Le.set(Me.id,tt)}let Xe=re.size===0;q=null,v();try{if(ce){let Me=new Set(le.map(at=>at.id));for(let[at,tt]of re)Me.has(at)||(tt.removeFromParent(),re.delete(at),D.delete(at),F.get(at)?.dispose(),F.delete(at),G.delete(at))}for(let Me of ze){let at=Le.get(Me.id),tt=Re.get(Me.id),dt=JSON.stringify([Me.type,Me.orientation,Me.hp,tt?.active??Me.active]),ft=re.get(Me.id);if(D.get(Me.id)!==dt){let zt=W.get(dt);zt||(zt=Ha({block:at,starMadeAtlasLayout:ae,orientation:Me.orientation,active:tt?.active??Me.active,light:[0,0,0],hitPoints:Sl(Me.hp)}),W.set(dt,zt),L.geometryBuilds++),ft?(ft.geometry=zt,ft.material=ne[at.transparent?1:0]):(ft=new Nt(zt,ne[at.transparent?1:0]),ft.userData.blockId=Me.id,U.add(ft),re.set(Me.id,ft)),D.set(Me.id,dt)}ft.userData.active=_e(Me),ft.position.set(Me.position.x,Me.position.y,Me.position.z);let Bt=Me.type===479?JSON.stringify([Me.position,Me.orientation]):null;if(G.get(Me.id)!==Bt&&(F.get(Me.id)?.dispose(),F.delete(Me.id),G.delete(Me.id),Me.type===479)){let zt=nl({position:[Me.position.x,Me.position.y,Me.position.z],orientation:Me.orientation,text:(tt?tt.text:P.initialText(Me.id))??void 0,background:se.blue,backgrounds:se,fontFamily:e.fontFamily,createCanvas:()=>document.createElement("canvas")});zt.root.traverse(Ci=>{Ci.userData.blockId=Me.id}),U.add(zt.root),F.set(Me.id,zt),G.set(Me.id,Bt),L.panelBuilds++}}if(ce){let Me=new Set(D.values());for(let[dt,ft]of W)Me.has(dt)||(ft.dispose(),W.delete(dt));let at=P.getEdges(),tt=JSON.stringify([le.map(dt=>[dt.id,dt.type,dt.position]),at]);if(tt!==ee){let dt=new Map(le.map(Bt=>[Bt.id,Bt])),ft=new an;ft.visible=y;try{for(let Bt of at){let zt=dt.get(Bt.controllerId),Ci=dt.get(Bt.targetId);if(!hh(zt,Ci,Le.get(zt?.id),Le.get(Ci?.id)))continue;let Wr=uh(zt.position,Ci.position),gr=new Ot;gr.setAttribute("position",new yt(Wr.positions,3)),gr.setAttribute("normal",new yt(Wr.normals,3)),gr.setAttribute("uv",new yt(Wr.uvs,2)),gr.setIndex(Wr.indices);let so=new Nt(gr,Ei);so.userData.edgeId=Bt.id,so.userData.ends=[zt.id,Ci.id],ft.add(so)}}catch(Bt){for(let zt of ft.children)zt.geometry.dispose();throw Bt}for(let Bt of X.children)Bt.geometry.dispose();X.removeFromParent(),X=ft,U.add(ft),ee=tt,L.connectionBuilds++}p=le.some(dt=>$r(Le.get(dt.id))),E=P,N=le,A=at,Ne(B),pn(),Xe&&xt()}}catch(Me){throw Ge(),Me}}for(let[Le,Xe]of F){let Me=Re.get(Le);Xe.update((Me?Me.text:P.initialText(Le))??void 0)}Ee?.moved&&Q(),Te=!0,L.nativeBlocks=re.size,L.connections=X.children.length,L.displays=F.size,n.dataset.nativeBlocks=String(L.nativeBlocks),n.dataset.nativeConnections=String(L.connections),n.dataset.nativeDisplays=String(L.displays),i(`${re.size} native blocks \xB7 ${X.children.length} native-style connections \xB7 ${F.size} Display panels`)},Yt=function(I){I||(Fe++,fe(),Be=null),w=!!I,cancelAnimationFrame(m),M=0,w||(v(),ue.cancel()),w&&(pn(),we())},mn=function(I,K){let ce=nl({position:[0,0,0],orientation:K,text:I,background:se.blue,backgrounds:se,fontFamily:e.fontFamily,createCanvas:()=>document.createElement("canvas")});try{let le=new Or;le.background=U.background,le.add(ce.root);let Re=ce.root.matrix,_e=new R(128,128,0).applyMatrix4(Re),ze=new R(0,0,1).transformDirection(Re),Le=new xi(-.53,.53,.53,-.53,.01,10);return Le.position.copy(_e).addScaledVector(ze,2),Le.up.set(0,-1,0).transformDirection(Re),Le.lookAt(_e),d.setSize(384,384,!1),d.render(le,Le),d.domElement.toDataURL("image/png")}finally{ce.dispose(),pn(),f=3}},[O,oe,de]=await Promise.all([il(e.config).then(I=>I.text()),il(e.types).then(I=>I.text()),il(e.shaders).then(I=>I.json())]);Z=Yr(O,oe),Fu(de);for(let I of(e.iconSheets??[]).slice(0,32))try{if(!Number.isInteger(I.layer)||I.layer<0||I.layer>31||Ae.some(ce=>ce.layer===I.layer))throw new Error("Invalid or duplicate icon sheet");let K=new Image;K.src=I.url,await K.decode(),Xr(I.layer*256,K.naturalWidth,K.naturalHeight),Ae.push({...I,width:K.naturalWidth,height:K.naturalHeight})}catch(K){pe.push(`Inventory sheet ${I.layer}: ${K.message}`)}c({entries:[...Z.values()],sheets:Ae,warnings:pe});let We=new cr,je=new ro,ht=async(I,K=null)=>{let ce=qe(await(K==="tga"||I.endsWith(".tga")?je:We).loadAsync(I));return ce.colorSpace=Dt,ce.flipY=!1,ce.wrapS=ce.wrapT=en,ce.magFilter=bt,ce.minFilter=Ft,ce.needsUpdate=!0,ce},_t=new Map([["overlays.png",[e.overlay]]]);for(let I of e.textures){let K="t"+String(I.layer).padStart(3,"0");_t.set(K+".png",[I.url]),I.normal&&_t.set(K+"_NRM.png",[I.normal,I.normalFormat])}let et=[],Mt={load(I,K,ce,le){let Re=_t.get(I.split("/").pop());if(!Re){le(new Error("Missing texture "+I));return}let _e=ht(...Re);et.push(_e),_e.then(K,le)}},ct=Nu({baseUrl:"",tileSize:e.tileSize,textureLoader:Mt,parallel:!0,includeNormals:!0,includeCustom:!1});se={};for(let[I,K]of Object.entries(e.backgrounds))et.push(ht(K).then(ce=>{se[I]=ce}));let wn=await Promise.allSettled([ct,...et]);for(let I of wn)if(I.status==="rejected")throw I.reason;let{layers:qt,normalLayers:En,overlay:fn,layout:ri}=await ct;ae=ri;for(let[I,K]of[[400,e.fonts.regular],[700,e.fonts.bold]]){let ce=new FontFace(e.fontFamily,`url("${K}")`,{weight:String(I)});await ce.load(),document.fonts.add(ce),u.push(ce)}await document.fonts.ready,d=new Fs({antialias:!0,preserveDrawingBuffer:!0}),d.setPixelRatio(Math.min(devicePixelRatio,2)),d.outputColorSpace=Jt,d.toneMapping=Rn,d.debug.onShaderError=(I,K,ce,le)=>{let Re=[I.getProgramInfoLog(K),I.getShaderInfoLog(ce),I.getShaderInfoLog(le)].filter(Boolean).join(`
`);L.shaderErrors.push(Re),w=!1,fe(),r(new Error("Native shader compilation failed: "+Re))},d.domElement.setAttribute("aria-label","Native StarMade physical circuit"),d.domElement.dataset.renderer="StarMade-3D",n.replaceChildren(d.domElement,ie),g=new io(z,d.domElement),g.enableDamping=!0,g.dampingFactor=.08,g.minDistance=.8,g.maxDistance=1e3,ne=[!1,!0].map(I=>qe(eh({textureLayers:qt,normalTextureLayers:En,overlayMap:fn,blended:I,lightPosition:new R(450,900,350),zNear:z.near,zFar:z.far})));for(let I of ne)ih(I,3);let Ei=qe(new Vs({color:16777215,shininess:64,specular:new Ze(.9,.9,.9)}));U.add(new qs(16777215,.6));let mr=new Xs(16777215,2);mr.position.set(450,900,350),U.add(mr),x=new ResizeObserver(pn),x.observe(n);let Tt=d.domElement;Tt.tabIndex=0,g.addEventListener("change",()=>{Te=!0,ge()}),window.addEventListener("blur",ke);let Y=new Map([["ArrowLeft",[-1,0,0]],["ArrowRight",[1,0,0]],["ArrowUp",[0,0,-1]],["ArrowDown",[0,0,1]],["PageUp",[0,1,0]],["PageDown",[0,-1,0]],["Enter",[0,0,0]]]);return Tt.addEventListener("blur",()=>{q&&fe()}),Tt.addEventListener("keydown",I=>{if(I.key==="Escape"){fe(),I.preventDefault();return}if(!w||!P||j!=="place"||ue.pending||I.ctrlKey||I.metaKey||I.altKey||I.shiftKey||I.isComposing)return;let K=Y.get(I.key);if(!K)return;I.preventDefault(),Be=null;let ce=q&&I.key==="Enter"&&!I.repeat,le=q??(T?P.block(T).position:{x:0,y:k,z:0});if(q={x:le.x+K[0],y:le.y+K[1],z:le.z+K[2]},Ie="",b({position:q}),ce&&Oe){let Re=q;q=null,v(),s({mode:"place",position:Re,type:me,orientation:Se})}}),Tt.addEventListener("contextmenu",I=>{I.preventDefault(),I.detail===0&&s({mode:"context",blockId:T,clientX:I.clientX||Tt.getBoundingClientRect().left+24,clientY:I.clientY||Tt.getBoundingClientRect().top+24})}),Tt.addEventListener("auxclick",I=>I.preventDefault()),Tt.addEventListener("pointerdown",I=>{if(q=null,he++,Be=I,v(),!w||!P||I.isPrimary===!1){fe();return}if(Tt.focus({preventScroll:!0}),be=Ti(I,"select"),!ue.begin(I,Fe)){fe(),I.stopImmediatePropagation();return}if(j==="select"&&I.button===0&&be&&!I.ctrlKey&&!I.metaKey){let K=P.block(be.blockId),ce=De.includes(K.id)?De.filter(le=>re.get(le)?.visible):[K.id];Ee=new eo(K,I,H,ul(P,ce,K.id)),Ee.ids=ce,Ee.members=ce.map(le=>{let Re=re.get(le);return{mesh:Re,origin:Re.position.clone(),panel:F.get(le)}}),g.enabled=!1}Tt.setPointerCapture(I.pointerId)},{capture:!0}),Tt.addEventListener("pointermove",I=>{q=null,Be=I,ue.move(I),Ee&&Ee.move(I)&&Q(),ue.pending||(Ai(I),Te=!1)}),Tt.addEventListener("pointerleave",()=>{Be=null,!ue.pending&&!q&&v()}),Tt.addEventListener("pointercancel",fe),Tt.addEventListener("wheel",fe,{passive:!0}),Tt.addEventListener("lostpointercapture",()=>{let I=he;setTimeout(()=>{ue.pending&&I===he&&fe()},0)}),Tt.addEventListener("pointerup",I=>{if(Ee&&I.pointerId!==Ee.pointerId)return;let K=Ee?.finish(I),ce=Ee?.moved;if(K&&Ee.ids.length>1&&(K.ids=Ee.ids),V(),v(),ce){ue.cancel(),be=null,K&&s(K);return}let le=be;if(be=null,!ue.end(I,Fe)||!w)return;let _e=Ti(I,"select");if(I.button===2)s({mode:"context",blockId:le?.blockId===_e?.blockId?_e?.blockId:null,clientX:I.clientX,clientY:I.clientY});else if(I.button===1)le?.blockId&&le.blockId===_e?.blockId&&s({mode:"sample",blockId:_e.blockId});else if(I.ctrlKey||I.metaKey||I.shiftKey)_e?.blockId&&t(_e.blockId,{toggle:!0});else if(j==="select")_e?.blockId?t(_e.blockId):t(null);else if(j==="place"){let ze=Ti(I,"place");Ie="",Ai(I),Oe&&ze&&(v(),s({mode:"place",position:ze.position,type:me,orientation:Se}))}else _e?.blockId&&s({mode:j,blockId:_e.blockId});Ie="",Be=I,w&&j==="place"&&Ai(I)}),{displayProof:mn,update:Pt,select:Ce,focus:xt,section:Ne,orient:$e,cameraState:Ve,restoreCamera:Ye,setVisible:Yt,dispose:ot,setTool:$,zoom(I){if(z.isOrthographicCamera){z.zoom/=I,pn();return}z.position.sub(g.target).multiplyScalar(I).add(g.target),g.update()},connections(I){f=3,y=!!I,X.visible=y},screenPoint(I){let K=re.get(I);if(!K?.visible)return null;let ce=K.position.clone().project(z);return{x:(ce.x+1)*n.clientWidth/2,y:(1-ce.y)*n.clientHeight/2}},capture(){if(!d||L.shaderErrors.length)throw new Error("Native frame unavailable");return d.render(U,z),d.domElement.toDataURL("image/png")},catalogue(){return{entries:[...Z.values()],sheets:Ae,warnings:pe}},diagnostics(){return{...L,selectionColours:{selected:He.selected,controlled:He.controlled},projection:z.type,iconSheets:Ae.length,iconWarnings:[...pe],brushType:me,brushOrientation:Se,catalogueBlocks:Z.size,renderer:"StarMade-3D 1.4.2",three:"164",connectionsVisible:y,visibleConnectionIds:X.children.filter(I=>y&&I.visible).map(I=>I.userData.edgeId),selected:T,selectedIds:[...De],selectionRelations:[...Xa(A,De)].map(([I,K])=>({blockId:I,role:K})),buildMode:!0,grid:Pe?{visible:Pe.visible,x:Pe.position.x,y:Pe.position.y,z:Pe.position.z,size:Pe.userData.size,spacing:Pe.userData.size/128}:null,movePreview:Ee?.moved?{count:Ee.ids.length,blockId:Ee.blockId,position:{...Ee.position},valid:Ee.valid}:null,tool:j,workLayer:k,preview:Oe?{x:Oe.position.x,y:Oe.position.y,z:Oe.position.z}:null,displayTexts:[...F.keys()].map(I=>({blockId:I,text:S?.states?.find(K=>K.blockId===I)?.text??P?.initialText(I)??null}))}}}}catch(O){throw ot(),O}}globalThis.SML_NATIVE3D_FACTORY=Pv;})();
/*! For license information please see bundle.js.LEGAL.txt */
