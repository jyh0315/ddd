// 병원 복도 배경 (corridor.py로 생성)
window.CORRIDOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
<defs>
 <linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#a9bfb8"/><stop offset="1" stop-color="#2c403c"/></linearGradient>
 <linearGradient id="wr" x1="1" x2="0"><stop offset="0" stop-color="#a3bab3"/><stop offset="1" stop-color="#2c403c"/></linearGradient>
 <linearGradient id="bl" x1="0" x2="1"><stop offset="0" stop-color="#3f6a63"/><stop offset="1" stop-color="#14292600"/></linearGradient>
 <linearGradient id="br" x1="1" x2="0"><stop offset="0" stop-color="#3c665f"/><stop offset="1" stop-color="#14292600"/></linearGradient>
 <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4b625d"/><stop offset=".55" stop-color="#2a3f3b"/><stop offset="1" stop-color="#101d1b"/></linearGradient>
 <linearGradient id="cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d918b"/><stop offset="1" stop-color="#1d2c29"/></linearGradient>
 <radialGradient id="fog" cx="1180" cy="500" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#050c0b" stop-opacity=".85"/><stop offset=".55" stop-color="#050c0b" stop-opacity=".35"/><stop offset="1" stop-color="#050c0b" stop-opacity="0"/></radialGradient>
 <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
 <filter id="glow2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="34"/></filter>
 <filter id="soft"><feGaussianBlur stdDeviation="2"/></filter>
</defs>
<rect width="1920" height="1080" fill="#0d1817"/>
<polygon points="-142.2,-627.8 2502.2,-627.8 1265.0,427.5 1095.0,427.5" fill="url(#cl)"/>
<polygon points="-142.2,1472.2 2502.2,1472.2 1265.0,562.5 1095.0,562.5" fill="url(#fl)"/>
<polygon points="-142.2,-627.8 1095.0,427.5 1095.0,562.5 -142.2,1472.2" fill="url(#wl)"/>
<polygon points="2502.2,-627.8 1265.0,427.5 1265.0,562.5 2502.2,1472.2" fill="url(#wr)"/>
<polygon points="-142.2,927.8 1095.0,527.5 1095.0,562.5 -142.2,1472.2" fill="url(#bl)"/>
<polygon points="2502.2,927.8 1265.0,527.5 1265.0,562.5 2502.2,1472.2" fill="url(#br)"/>
<polygon points="-140.7,733.3 1095.1,515.0 1095.1,518.0 -140.7,780.0" fill="#c9d8d3" opacity=".55"/>
<polygon points="2500.7,733.3 1264.9,515.0 1264.9,518.0 2500.7,780.0" fill="#c9d8d3" opacity=".55"/>
<line x1="247" y1="1472" x2="1120" y2="562" stroke="#0f1c1a" stroke-opacity=".5" stroke-width="2"/>
<line x1="713" y1="1472" x2="1150" y2="562" stroke="#0f1c1a" stroke-opacity=".5" stroke-width="2"/>
<line x1="1180" y1="1472" x2="1180" y2="562" stroke="#0f1c1a" stroke-opacity=".5" stroke-width="2"/>
<line x1="1647" y1="1472" x2="1210" y2="562" stroke="#0f1c1a" stroke-opacity=".5" stroke-width="2"/>
<line x1="2113" y1="1472" x2="1240" y2="562" stroke="#0f1c1a" stroke-opacity=".5" stroke-width="2"/>
<line x1="265" y1="1173" x2="2095" y2="1173" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="2.3"/>
<line x1="487" y1="1010" x2="1873" y2="1010" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="1.7"/>
<line x1="655" y1="886" x2="1705" y2="886" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="1.3"/>
<line x1="782" y1="793" x2="1578" y2="793" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="1.0"/>
<line x1="878" y1="722" x2="1482" y2="722" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="0.8"/>
<line x1="952" y1="668" x2="1408" y2="668" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="0.6"/>
<line x1="1007" y1="627" x2="1353" y2="627" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="0.6"/>
<line x1="1049" y1="596" x2="1311" y2="596" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="0.6"/>
<line x1="1081" y1="573" x2="1279" y2="573" stroke="#0f1c1a" stroke-opacity=".45" stroke-width="0.6"/>
<polygon points="649.7,306.2 809.9,364.8 809.9,772.6 649.7,890.6" fill="#22312e"/>
<polygon points="663.5,329.6 802.9,375.6 802.9,777.8 663.5,880.4" fill="#7f958f" opacity=".9"/>
<polygon points="759.8,405.9 779.1,410.2 779.1,511.8 759.8,512.4" fill="#c8e0d9" opacity=".55"/>
<polygon points="685.5,558.3 715.1,554.8 715.1,571.2 685.5,575.8" fill="#1b2725"/>
<polygon points="501.2,120.0 635.1,195.0 635.1,262.4 501.2,204.0" fill="#e9efe9" opacity=".75"/>
<polygon points="939.5,412.1 975.5,425.3 975.5,650.6 939.5,677.1" fill="#22312e"/>
<polygon points="942.4,421.6 973.4,431.8 973.4,652.2 942.4,675.0" fill="#7f958f" opacity=".9"/>
<polygon points="962.6,451.3 967.3,452.4 967.3,506.3 962.6,506.4" fill="#c8e0d9" opacity=".55"/>
<polygon points="946.6,527.5 952.7,526.8 952.7,534.8 946.6,535.8" fill="#1b2725"/>
<polygon points="913.1,350.6 936.6,363.7 936.6,393.9 913.1,383.6" fill="#e9efe9" opacity=".75"/>
<polygon points="1030.4,445.3 1042.8,449.9 1042.8,601.0 1030.4,610.2" fill="#22312e"/>
<polygon points="1031.5,451.0 1041.9,454.4 1041.9,601.7 1031.5,609.4" fill="#7f958f" opacity=".9"/>
<polygon points="1038.1,468.2 1039.7,468.6 1039.7,504.1 1038.1,504.2" fill="#c8e0d9" opacity=".55"/>
<polygon points="1032.8,517.3 1034.8,517.1 1034.8,522.2 1032.8,522.5" fill="#1b2725"/>
<polygon points="1020.6,410.7 1029.3,415.6 1029.3,434.3 1020.6,430.5" fill="#e9efe9" opacity=".75"/>
<polygon points="1071.4,460.3 1076.3,462.1 1076.3,576.4 1071.4,580.0" fill="#22312e"/>
<polygon points="1072.0,464.4 1075.8,465.6 1075.8,576.8 1072.0,579.5" fill="#7f958f" opacity=".9"/>
<polygon points="1074.4,476.4 1075.0,476.5 1075.0,503.1 1074.4,503.1" fill="#c8e0d9" opacity=".55"/>
<polygon points="1072.5,512.7 1073.2,512.6 1073.2,516.4 1072.5,516.5" fill="#1b2725"/>
<polygon points="1066.3,436.4 1070.8,438.9 1070.8,452.4 1066.3,450.4" fill="#e9efe9" opacity=".75"/>
<polygon points="1710.3,306.2 1550.1,364.8 1550.1,772.6 1710.3,890.6" fill="#22312e"/>
<polygon points="1696.5,329.6 1557.1,375.6 1557.1,777.8 1696.5,880.4" fill="#7a918a" opacity=".9"/>
<polygon points="1600.2,405.9 1580.9,410.2 1580.9,511.8 1600.2,512.4" fill="#c8e0d9" opacity=".55"/>
<polygon points="1674.5,558.3 1644.9,554.8 1644.9,571.2 1674.5,575.8" fill="#1b2725"/>
<polygon points="1858.8,120.0 1724.9,195.0 1724.9,262.4 1858.8,204.0" fill="#e9efe9" opacity=".75"/>
<polygon points="1420.5,412.1 1384.5,425.3 1384.5,650.6 1420.5,677.1" fill="#22312e"/>
<polygon points="1417.6,421.6 1386.6,431.8 1386.6,652.2 1417.6,675.0" fill="#7a918a" opacity=".9"/>
<polygon points="1397.4,451.3 1392.7,452.4 1392.7,506.3 1397.4,506.4" fill="#c8e0d9" opacity=".55"/>
<polygon points="1413.4,527.5 1407.3,526.8 1407.3,534.8 1413.4,535.8" fill="#1b2725"/>
<polygon points="1446.9,350.6 1423.4,363.7 1423.4,393.9 1446.9,383.6" fill="#e9efe9" opacity=".75"/>
<polygon points="1329.6,445.3 1317.2,449.9 1317.2,601.0 1329.6,610.2" fill="#22312e"/>
<polygon points="1328.5,451.0 1318.1,454.4 1318.1,601.7 1328.5,609.4" fill="#7a918a" opacity=".9"/>
<polygon points="1321.9,468.2 1320.3,468.6 1320.3,504.1 1321.9,504.2" fill="#c8e0d9" opacity=".55"/>
<polygon points="1327.2,517.3 1325.2,517.1 1325.2,522.2 1327.2,522.5" fill="#1b2725"/>
<polygon points="1339.4,410.7 1330.7,415.6 1330.7,434.3 1339.4,430.5" fill="#e9efe9" opacity=".75"/>
<polygon points="1288.6,460.3 1283.7,462.1 1283.7,576.4 1288.6,580.0" fill="#22312e"/>
<polygon points="1288.0,464.4 1284.2,465.6 1284.2,576.8 1288.0,579.5" fill="#7a918a" opacity=".9"/>
<polygon points="1285.6,476.4 1285.0,476.5 1285.0,503.1 1285.6,503.1" fill="#c8e0d9" opacity=".55"/>
<polygon points="1287.5,512.7 1286.8,512.6 1286.8,516.4 1287.5,516.5" fill="#1b2725"/>
<polygon points="1293.7,436.4 1289.2,438.9 1289.2,452.4 1293.7,450.4" fill="#e9efe9" opacity=".75"/>
<polygon points="995.2,357.8 1013.4,371.8 1013.4,395.5 995.2,384.1" fill="#1fae64"/>
<polygon points="995.2,357.8 1013.4,371.8 1013.4,395.5 995.2,384.1" fill="#2df08a" filter="url(#glow)" opacity=".7"/>
<polygon points="1095.0,427.5 1265.0,427.5 1265.0,562.5 1095.0,562.5" fill="#1a2826"/>
<polygon points="1142.5,472.5 1217.5,472.5 1217.5,562.5 1142.5,562.5" fill="#5d716c"/>
<line x1="1180.0" y1="472.5" x2="1180.0" y2="562.5" stroke="#1a2826" stroke-width="1.5"/>
<g id="redlamp"><circle cx="1180.0" cy="452.5" r="40" fill="#ff2a1a" opacity=".35" filter="url(#glow2)"/><circle cx="1180.0" cy="452.5" r="5" fill="#ff5a40"/></g>
<g class="lamp" id="L0"><polygon points="145.8,-382.6 704.3,94.0 704.3,612.0 145.8,743.5" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/><polygon points="2214.2,-382.6 1655.7,94.0 1655.7,612.0 2214.2,743.5" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/>
 <ellipse cx="1180.0" cy="1892.4" rx="208.1" ry="45.4" fill="#dff3ec" opacity=".22" filter="url(#glow)"/>
 <polygon points="990.3,-153.9 1369.7,-153.9 1320.0,17.3 1040.0,17.3" fill="#f4fbf8" filter="url(#glow2)" opacity=".75"/>
 <polygon points="990.3,-153.9 1369.7,-153.9 1320.0,17.3 1040.0,17.3" fill="#f6fcfa"/></g>
<g class="lamp" id="L1"><polygon points="670.9,65.5 857.3,224.6 857.3,576.0 670.9,619.9" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/><polygon points="1689.1,65.5 1502.7,224.6 1502.7,576.0 1689.1,619.9" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/>
 <ellipse cx="1180.0" cy="1348.5" rx="126.8" ry="27.7" fill="#dff3ec" opacity=".22" filter="url(#glow)"/>
 <polygon points="1072.5,129.5 1287.5,129.5 1269.5,191.5 1090.5,191.5" fill="#f4fbf8" filter="url(#glow2)" opacity=".75"/>
 <polygon points="1072.5,129.5 1287.5,129.5 1269.5,191.5 1090.5,191.5" fill="#f6fcfa"/></g>
<g class="lamp" id="L2"><polygon points="855.4,223.0 942.8,297.6 942.8,555.8 855.4,576.4" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/><polygon points="1504.6,223.0 1417.2,297.6 1417.2,555.8 1504.6,576.4" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/>
 <ellipse cx="1180.0" cy="1090.2" rx="88.2" ry="19.2" fill="#dff3ec" opacity=".22" filter="url(#glow)"/>
 <polygon points="1107.7,250.6 1252.3,250.6 1243.7,280.3 1116.3,280.3" fill="#f4fbf8" filter="url(#glow2)" opacity=".75"/>
 <polygon points="1107.7,250.6 1252.3,250.6 1243.7,280.3 1116.3,280.3" fill="#f6fcfa"/></g>
<g class="lamp" id="L3"><polygon points="949.2,303.0 997.1,343.9 997.1,543.1 949.2,554.3" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/><polygon points="1410.8,303.0 1362.9,343.9 1362.9,543.1 1410.8,554.3" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/>
 <ellipse cx="1180.0" cy="940.2" rx="65.8" ry="14.4" fill="#dff3ec" opacity=".22" filter="url(#glow)"/>
 <polygon points="1127.0,317.4 1233.0,317.4 1228.2,333.9 1131.8,333.9" fill="#f4fbf8" filter="url(#glow2)" opacity=".75"/>
 <polygon points="1127.0,317.4 1233.0,317.4 1228.2,333.9 1131.8,333.9" fill="#f6fcfa"/></g>
<g class="lamp" id="L4"><polygon points="1005.6,351.1 1034.4,375.7 1034.4,534.3 1005.6,541.1" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/><polygon points="1354.4,351.1 1325.6,375.7 1325.6,534.3 1354.4,541.1" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/>
 <ellipse cx="1180.0" cy="842.6" rx="51.2" ry="11.2" fill="#dff3ec" opacity=".22" filter="url(#glow)"/>
 <polygon points="1139.3,359.6 1220.7,359.6 1217.8,369.5 1142.2,369.5" fill="#f4fbf8" filter="url(#glow2)" opacity=".75"/>
 <polygon points="1139.3,359.6 1220.7,359.6 1217.8,369.5 1142.2,369.5" fill="#f6fcfa"/></g>
<g class="lamp" id="L5"><polygon points="1043.1,383.1 1061.5,398.8 1061.5,527.9 1043.1,532.2" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/><polygon points="1316.9,383.1 1298.5,398.8 1298.5,527.9 1316.9,532.2" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/>
 <ellipse cx="1180.0" cy="774.5" rx="41.0" ry="9.0" fill="#dff3ec" opacity=".22" filter="url(#glow)"/>
 <polygon points="1147.6,388.4 1212.4,388.4 1210.5,394.8 1149.5,394.8" fill="#f4fbf8" filter="url(#glow2)" opacity=".75"/>
 <polygon points="1147.6,388.4 1212.4,388.4 1210.5,394.8 1149.5,394.8" fill="#f6fcfa"/></g>
<g class="lamp" id="L6"><polygon points="1069.6,405.8 1081.9,416.3 1081.9,523.1 1069.6,526.0" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/><polygon points="1290.4,405.8 1278.1,416.3 1278.1,523.1 1290.4,526.0" fill="#eaf6f1" opacity=".10" filter="url(#glow2)"/>
 <ellipse cx="1180.0" cy="724.5" rx="33.6" ry="7.3" fill="#dff3ec" opacity=".22" filter="url(#glow)"/>
 <polygon points="1153.7,409.3 1206.3,409.3 1205.1,413.5 1154.9,413.5" fill="#f4fbf8" filter="url(#glow2)" opacity=".75"/>
 <polygon points="1153.7,409.3 1206.3,409.3 1205.1,413.5 1154.9,413.5" fill="#f6fcfa"/></g>
<rect width="1920" height="1080" fill="url(#fog)"/>
</svg>`;
