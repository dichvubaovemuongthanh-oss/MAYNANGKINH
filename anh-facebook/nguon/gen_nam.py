import re
from playwright.sync_api import sync_playwright as P
css=open('b4.html').read().split('</style>')[0]
css+='''.p{border-radius:30px;text-align:center;height:170px;padding-top:28px}.p b{display:block;font-size:44px;color:#1f5fe6;line-height:1.2}.p span{display:block;font-size:26px;font-weight:600;color:#3a4660;margin-top:8px}</style>'''
V=[('nam-01-co-san-mien-nam',['MÁY NÂNG KÍNH','CÓ SẴN MIỀN NAM'],'CHO THUÊ DVL500 THEO NGÀY, THEO THÁNG',[('500 KG','Tải nâng'),('ẮC QUY','Không cần kéo điện'),('GIAO TẬN NƠI','Tận công trình')],'TP.HCM – BÌNH DƯƠNG – ĐỒNG NAI','CÓ SẴN TẠI NGÃ TƯ BÌNH CHUẨN, THUẬN AN'),
('nam-02-binh-duong',['LẮP KÍNH NẶNG','Ở BÌNH DƯƠNG?'],'THUÊ MÁY NÂNG KÍNH DVL500 NGAY TẠI THUẬN AN',[('500 KG','Tải nâng'),('4 MÂM HÚT','Bám chắc mặt kính'),('81 KG','Trọng lượng máy')],'MÁY CÓ SẴN TẠI NGÃ TƯ BÌNH CHUẨN','THUÊ THEO NGÀY HOẶC THEO THÁNG'),
('nam-03-dong-nai',['KÍNH KHỔ LỚN','Ở ĐỒNG NAI?'],'CHO THUÊ MÁY NÂNG KÍNH, GIAO TẬN CÔNG TRÌNH',[('500 KG','Tải nâng'),('THEO NGÀY','Khi việc gấp, ít tấm'),('THEO THÁNG','Khi lắp dài ngày')],'NHẮN KÍCH THƯỚC VÀ ĐỘ DÀY TẤM KÍNH','BÊN EM TƯ VẤN MÁY PHÙ HỢP')]
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1350})
    for n,t,s,c,f1,f2 in V:
        h=css+''.join(f'<div class="a c g" style="top:{14+i*126}px;padding-top:24px;font-size:100px;letter-spacing:-2.5px;line-height:1.3">{x}</div>' for i,x in enumerate(t))
        h+=f'<div class="a c" style="top:316px;font-size:36px">{s}</div><div class="a card" style="top:392px;height:570px"></div><img class=a src=mach.png style="left:50%;transform:translateX(-50%);top:412px;height:470px;mix-blend-mode:multiply"><div class="a c" style="top:896px;font-size:36px;color:#1f5fe6">DVL500</div>'
        h+=''.join(f'<div class="a card p" style="left:{60+i*330}px;width:300px;top:1002px"><b style="height:53px;line-height:53px;font-size:{35 if len(x)>9 else 44}px">{x}</b><span>{y}</span></div>' for i,(x,y) in enumerate(c))
        h+=f'<div class="a c" style="top:1218px;font-size:36px;line-height:1.45">{f1}<br><span style="color:#1f5fe6">{f2}</span></div>'
        open(n+'.html','w').write(h);g.goto(f'file:///home/claude/cat/{n}.html');g.wait_for_timeout(900);g.screenshot(path=n+'.png')
        print(n,g.evaluate("[...document.querySelectorAll('.c,b,.p span')].filter(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return q.left<20||q.right>1060}).map(e=>e.innerText)"))
