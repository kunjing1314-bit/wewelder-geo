from pathlib import Path
import csv

out = Path(r"C:\Users\Administrator\Desktop\SEO&GEO\04_外链")
rows = [
    # priority, tier, domain, platform_type, link_attr, online, action, target_url, anchor, asset, notes
    (1,"A","wordpress.com","博客/品牌站","dofollow","33/47","建 WEWELDER 品牌博客；发 1 篇 cornerstone 文章；作者简介放签名","https://wewelder.com/","WEWELDER® welding torches and consumables","文章1","高信任；不要批量注册；每篇只放 1 个品牌链接"),
    (1,"A","blogger.com","博客/品牌站","dofollow","91/155","建品牌博客；发 1 篇技术文章；页脚签名","https://wewelder.com/","WEWELDER® official site","文章1","Google 资产；保留长期更新"),
    (1,"A","sites.google.com","品牌档案页","dofollow","20/40","建 1 页品牌档案（About/产品/联系/官网）","https://wewelder.com/","WEWELDER® — MIG/TIG/Plasma torches","档案页","适合做实体页；链到官网与 geo"),
    (1,"A","substack.com"," newsletter/文章","dofollow","21/53","开品牌通讯；发 1 篇选型文章；About 放签名","https://wewelder.com/","WEWELDER® welding consumables guide","文章2","订阅型；适合长期内容分发"),
    (1,"A","gitbook.com","技术文档/白皮书","dofollow","6/6","建公开 Space：产品术语/兼容性/选型；首页放官网","https://geo.wewelder.com/guide-mig-torch-consumables","WEWELDER® MIG consumables guide","文档","技术文档形态，B2B 可信度高"),
    (1,"A","site123.com","免费品牌站","dofollow","13/13","建 1 页品牌站；About+Contact 放官网","https://wewelder.com/","WEWELDER® official website","档案页","免费站，权重低但可索引"),
    (1,"A","wixsite.com","免费品牌站","dofollow","24/24","建 1 页品牌站；产品/关于/联系","https://wewelder.com/","WEWELDER® welding torch manufacturer","档案页","同上；不要做成 doorway"),
    (1,"A","home.blog","博客","dofollow","33/34","发 1 篇技术文章；作者签名","https://wewelder.com/","WEWELDER® welding torch consumables","文章1","WordPress 系；可长期"),
    (2,"A","write.as","博客","dofollow","32/63","发 1 篇短文/指南摘要；文末签名","https://wewelder.com/","WEWELDER® official site","文章2","轻量博客；适合内容分发"),
    (2,"A","mataroa.blog","博客","dofollow","30/43","发 1 篇选型文章；About 签名","https://wewelder.com/","WEWELDER® welding torches","文章2","极简博客；可索引"),
    (2,"B","github.com","代码/组织档案","nofollow","22/23","建 org profile + README：品牌/产品/官网/geo","https://wewelder.com/","WEWELDER® official site","档案页","nofollow 但高信任，适合实体与开发者引用"),
    (2,"B","medium.com","文章平台","nofollow","30/68","发 1 篇品牌/技术文章；作者 bio 放签名","https://wewelder.com/","WEWELDER® welding consumables","文章1","nofollow，但品牌曝光强；不要重复全文"),
    (2,"B","issuu.com","文档/目录","nofollow","1/1","上传产品目录/选型指南 PDF；描述放官网","https://wewelder.com/","WEWELDER® product catalog","PDF","高信任文档平台；适合目录/白皮书"),
    (2,"B","gravatar.com","头像/实体","nofollow","34/44","上传 logo；个人资料 website 填官网","https://wewelder.com/","WEWELDER®","档案页","统一创始人/品牌头像；实体一致性"),
    (3,"C","telegra.ph","轻量文章","dofollow","40/133","发 1 篇短文；文末签名","https://wewelder.com/","WEWELDER® official site","文章2","低权重；仅品牌提及，不期待权重"),
    (3,"C","graph.org","轻量文章","dofollow","32/34","发 1 篇短文；文末签名","https://wewelder.com/","WEWELDER® welding torches","文章2","Telegraph 系；低权重"),
    (3,"C","bio.site","链接聚合","dofollow","3/3","建品牌 link hub：官网/geo/ LinkedIn/YouTube","https://wewelder.com/","WEWELDER® official links","档案页","低权重；适合社媒 bio"),
    (3,"C","lit.link","链接聚合","dofollow","24/24","建品牌 link hub","https://wewelder.com/","WEWELDER® official site","档案页","低权重；适合社媒 bio"),
]
header = ["priority","tier","domain","platform_type","link_attr","online_rate","action","target_url","anchor_text","asset","notes"]
with (out / "可用外链清单_20261204.csv").open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f); w.writerow(header); w.writerows(rows)

track_header = ["序号","域名","平台类型","计划动作","目标URL","锚文本","内容资产","负责人","计划日期","完成日期","链接URL","链接属性","是否索引","GSC引荐域","备注"]
with (out / "外链执行记录表_20261204.csv").open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f); w.writerow(track_header)
    for i, r in enumerate(rows, 1):
        w.writerow([i, r[2], r[3], r[6], r[7], r[8], r[9], "", "", "", "", r[4], "", "", "按清单执行；不要批量"])
print("written", len(rows), "rows")
