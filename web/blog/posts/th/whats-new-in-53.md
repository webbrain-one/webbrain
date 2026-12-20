---
title: มีอะไรใหม่ใน 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: สำรวจหกการเปลี่ยนแปลงใน WebBrain 53.0.0 สำหรับ Chrome และ Firefox ตั้งแต่การตรวจสอบคำอ้างอิงบนหน้าเว็บ ไปจนถึงการทำเครื่องหมายบนภาพหน้าจอและการนำพรอมป์กลับมาใช้ซ้ำ
excerpt: เปรียบเทียบหน้าจอเก่าและใหม่สำหรับการทำงานกับหน้าเว็บ การแปล การนำทาง PDF การทำเครื่องหมายบนภาพหน้าจอ พรอมป์ที่บันทึกไว้ และการดาวน์โหลดวิดีโอ
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: สำรวจหกการเปลี่ยนแปลงใน WebBrain สำหรับ Chrome และ Firefox เลือกภาพหน้าจอเพื่อดูทั้งสองเวอร์ชันแบบเคียงข้างกัน
---

<section id="extension" class="grid" aria-label="การเปลี่ยนแปลงของส่วนขยาย">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">การทำงานกับหน้าเว็บ</h2>
      <p class="origin">แผงด้านข้าง · ถัดจากประวัติ</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="แถบเครื่องมือแชทที่มีประวัติและแชทใหม่" loading="lazy">
      <figcaption>คำแนะนำของหน้าเว็บเคยหายไปทันทีที่เริ่มการสนทนา</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="เมนูการทำงานกับหน้าเว็บเปิดอยู่เหนือแชท">
      <figcaption><h3>เปิดเมนู</h3><p>คลิกไอคอนหน้าเว็บถัดจากประวัติ เพื่อกลับไปที่เครื่องมือของหน้านี้โดยไม่ออกจากแชท</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="ปุ่มแสดงบนหน้าเว็บใต้คำตอบที่มีคำอ้างอิง" loading="lazy">
      <figcaption><h3>หาคำอ้างอิง</h3><p>เลือก แสดงบนหน้าเว็บ ใต้คำตอบเพื่อหาคำพูดที่ตรงตัวในเอกสารต้นฉบับ</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="ประโยคที่ตรงกันกับปุ่ม ตรวจสอบข้อกล่าวอ้างเหล่านี้" loading="lazy">
      <figcaption><h3>ตรวจสอบข้อกล่าวอ้าง</h3><p>เลือกข้อความที่ตรงกันเพื่ออ่านในบริบท ใช้ ตรวจสอบข้อกล่าวอ้างเหล่านี้ เพื่อถามถึงหลักฐานเบื้องหลังคำตอบ</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="ข้อความที่บันทึกไว้สองส่วนซึ่งเลือกไว้สำหรับเปรียบเทียบ" loading="lazy">
      <figcaption><h3>เปรียบเทียบข้อความ</h3><p>บันทึกข้อความจากแต่ละเว็บไซต์ ใน ส่วนที่เลือกที่บันทึกไว้ ให้เลือกสองถึงหกรายการแล้วถามว่าต่างกันอย่างไร มีเพียงข้อความที่เลือกและรายละเอียดแหล่งที่มาเท่านั้นที่ถูกใช้ในการเปรียบเทียบ</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="จุดหยุดแรกในทัวร์แนะนำของหน้าเว็บ" loading="lazy">
      <figcaption><h3>อ่านเป็นหมวด</h3><p>เลือก นำฉันสำรวจหน้านี้ เพื่อเคลื่อนไหวยหว่างหัวข้อหรือหน้า PDF หยุดที่หมวดใดก็ได้เพื่อสอบถามเกี่ยวกับหมวดย่อย</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="ตัวอย่างแสดงที่อยู่ปลายทางและข้อความโดยรอบ" loading="lazy">
      <figcaption><h3>ดูตัวอย่างลิงก์</h3><p>ตรวจสอบว่าลิงก์นำไปที่ใดและอ่านข้อความรอบ ๆ ก่อนตัดสินใจว่าจะตามลิงก์ไป</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="พื้นที่ที่เลือกของแผนภูมิการจราจรพร้อมสำหรับการตรวจสอบ" loading="lazy">
      <figcaption><h3>อธิบายพื้นที่</h3><p>วาดกรอบรอบแผนภูมิหรือแผนภาพ ตรวจสอบภาพที่ตัดไว้ในฉบับร่างก่อนส่งให้โมเดลที่รองรับรูปภาพ</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="เมนูการเลือกแบบเดิมที่ไม่มี คัดลอกและบันทึก" loading="lazy">
      <figcaption>เมนูการเลือกเคยเสนอคำถามและการเขียนใหม่ การเก็บคำอ้างอิงพร้อมแหล่งที่มาต้องทำแยกขั้นตอน</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="เมนู คัดลอกและบันทึก สำหรับข้อความที่เลือก" loading="lazy">
      <figcaption><h3>คัดลอกพร้อมแหล่งที่มา</h3><p>เลือกข้อความแล้วเปิด อื่น ๆ → คัดลอกและบันทึก เก็บคำอ้างอิงพร้อมแหล่งที่มา คัดลอกเป็น Markdown หรือบันทึกไว้ในเครื่องนี้</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">การแปลและการเขียน</h2>
      <p class="origin">เลือกข้อความ · แปลหรือพิสูจน์อักษร</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="การ์ดแปลแบบเดิมที่แสดงผลลัพธ์เดียว" loading="lazy">
      <figcaption>การ์ดเคยแสดงคำแปลเดียวพร้อมช่องสำหรับคำถามต่อเนื่อง</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="คำแปลภาษาอังกฤษสองแบบพร้อมหมายเหตุการใช้งาน">
      <figcaption><h3>ทางเลือก</h3><p>"atmosphere" หรือ "mood" เหมาะกว่ากัน? เลือก ทางเลือก เพื่อดูคำแปลที่ต่างกันและช่วงเวลาที่ใช้แต่ละแบบ</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="การแปลมาตรฐานพร้อมเมนู สไตล์" loading="lazy">
      <figcaption><h3>การแปลมาตรฐาน</h3><p>เลือกภาษาและสไตล์ แล้วคัดลอกผลลัพธ์ สลับกลับไปหาสไตล์ที่เคยลองในการ์ดนี้เพื่อดูคำตอบของมันอีกครั้ง</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="มุมมองพจนานุกรมพร้อมคำนิยามและประโยคตัวอย่าง" loading="lazy">
      <figcaption><h3>พจนานุกรม</h3><p>สำหรับคำหรือวลีที่สั้นไม่เกิน 120 อักขระ เลือก พจนานุกรม เพื่อขอคำนิยามและตัวอย่างจากโมเดลของคุณ</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="การ์ดพิสูจน์อักษรดั้งเดิมที่มีการเขียนใหม่เพียงแบบเดียว" loading="lazy">
      <figcaption>พิสูจน์อักษร เคยเสนอข้อแก้ไขโดยไม่มีการเลือกลักษณะการเขียน</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="การเขียนใหม่ที่กระชับขึ้นของประโยคเกี่ยวกับสวนสาธารณะ" loading="lazy">
      <figcaption><h3>ปรับแก้ฉบับร่าง</h3><p>ทำให้ประโยคชัดเจนขึ้น สั้นขึ้น เป็นทางการขึ้น หรือเป็นมิตรขึ้น ในช่องข้อความที่รองรับ ฉบับร่างเดิมของคุณจะคงอยู่ที่เดิมขณะที่คุณตรวจสอบข้อเสนอ</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="ตัวอย่างช่วงแรก">
    <div class="row">
      <h2 id="sources-title">แหล่งที่มาและ PDF</h2>
      <p class="origin">ลิงก์ที่บันทึก · เอกสารอ้างอิง · ตัวดู PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="ตัวอย่างรายการลิงก์แบบเดิมที่ไม่มีช่องทำเครื่องหมาย" loading="lazy">
      <figcaption>ตัวอย่างช่วงแรกอนุญาตให้ค้นหาลิงก์และตรวจสอบปลายทางทีละรายการ</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="ลิงก์สาธารณะสามรายการถูกเลือกในรายการ">
      <figcaption><h3>บันทึกลิงก์หลายรายการ</h3><p>เลือกลิงก์หลายรายการพร้อมกันใน ดูตัวอย่างลิงก์ เก็บลิงก์สาธารณะไว้ในเครื่องนี้ได้สูงสุด 100 รายการ และคัดลอกรายการอ่านของคุณเป็น Markdown</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="ตัวอย่างแบบเดิมพร้อมส่วนที่บันทึกไว้หนึ่งรายการ" loading="lazy">
      <figcaption>ข้อความที่บันทึกไว้มีลิงก์แหล่งที่มา แต่ไม่มีวิธีคัดลอกเอกสารอ้างอิงทั้งหมดพร้อมกัน</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="รูปแบบเอกสารอ้างอิงและตัวเลือกการอ้างอิงในเนื้อหา" loading="lazy">
      <figcaption><h3>อ้างอิงข้อความ</h3><p>คัดลอกเอกสารอ้างอิงเป็น APA, MLA, BibTeX หรือ Markdown คุณยังร่างการอ้างอิงในเนื้อหาได้ ตรวจสอบชื่อ วันที่ และเลขหน้าก่อนอ้างอิง</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="รูปภาพในตัวดู PDF แบบเดิม" loading="lazy">
      <figcaption>หลังจากตามเอกสารอ้างอิง คุณต้องหาทางกลับไปยังหน้าที่กำลังอ่านเอง</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="กลับไปที่หน้า 1 อยู่ใต้รูปภาพในหน้า 3" loading="lazy">
      <figcaption><h3>กลับไปที่หน้าของคุณ</h3><p>ตามรูปภาพหรือการอ้างอิง แล้วเลือก กลับไปที่หน้า ใน PDF แบบข้อความสูงสุด 100 หน้า WebBrain ยังหาการอ้างอิงแบบเลขที่ไม่ซ้ำและป้ายรูปภาพหรือตารางภาษาอังกฤษได้อีกด้วย</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">การทำเครื่องหมายบนภาพหน้าจอ</h2>
      <p class="origin">ตัวอย่างภาพหน้าจอ · ทำเครื่องหมาย</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="ปุ่ม บันทึกเป็น ใต้ภาพหน้าจอ" loading="lazy">
      <figcaption>คุณเคยต้องบันทึก PNG ต้นฉบับแล้วเปิดในแอปอื่นเพื่อทำเครื่องหมาย</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="ยอดรวมที่ถูกเน้น ลูกศร และที่อยู่ที่ถูกปิดทับในแผนภูมิ">
      <figcaption><h3>ทำเครื่องหมายบนสำเนา</h3><p>ชี้ไปที่จุดพุ่ง เน้นตัวเลข หรือปิดบังรายละเอียด ส่งออกสำเนา PNG จะบันทึกการแก้ไขของคุณ ต้นฉบับและรูปภาพที่แนบในแชทอยู่แล้วจะไม่เปลี่ยนแปลง</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="ทำเครื่องหมาย ถัดจาก บันทึกเป็น ในตัวดูตัวอย่าง" loading="lazy">
      <figcaption><h3>เปิดตัวแก้ไข</h3><p>เรียก /screenshot แล้วเลือก ทำเครื่องหมาย ข้าง บันทึกเป็น คุณวาดด้วยปุ่มลูกศรและย้อนกลับด้วย Ctrl+Z หรือ Cmd+Z ได้</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">พรอมป์ที่บันทึกไว้</h2>
      <p class="origin">กล่องข้อความ · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="คำแนะนำคำสั่งแบบเดิมสำหรับ /pr" loading="lazy">
      <figcaption>การพิมพ์ /pr เคยเสนอแต่คำสั่งที่มีอยู่ เช่น progress และ print คุณต้องวางพรอมป์ที่ใช้ซ้ำด้วยตัวเอง</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="พรอมป์ที่บันทึกไว้สำหรับรายงานประจำสัปดาห์และบันทึกการประชุม">
      <figcaption><h3>คลังพรอมป์</h3><p>บันทึกพรอมป์ไว้ในเครื่องนี้ได้สูงสุด 50 รายการ ค้นหาด้วยชื่อหรือวลีในพรอมป์ แล้วแทรกหนึ่งรายการลงในฉบับร่างของคุณ</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="คำแนะนำคำสั่งที่มี /prompts รวมอยู่ด้วย" loading="lazy">
      <figcaption><h3>หาพรอมป์</h3><p>พิมพ์ /prompts เพื่อเปิดคลัง หรือเพิ่มคำค้นหา เช่น /prompts weekly เพื่อจำกัดผลลัพธ์</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="การแก้ไขคำแนะนำของรายงานการจราจรประจำสัปดาห์" loading="lazy">
      <figcaption><h3>แก้ไขคำแนะนำ</h3><p>ตั้งชื่อพรอมป์และบันทึกคำแนะนำที่คุณต้องการใช้ซ้ำ คุณสามารถแก้ไขหรือลบในภายหลังได้</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="พรอมป์รายงานประจำสัปดาห์ในกล่องข้อความ" loading="lazy">
      <figcaption><h3>ตรวจสอบก่อนส่ง</h3><p>เลือก แทรก เพื่อวางข้อความในกล่องข้อความ ปรับวันที่หรือเพิ่มคำถามสำหรับหน้าปัจจุบัน แล้วส่งด้วยตัวเอง</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">การดาวน์โหลดวิดีโอ</h2>
      <p class="origin">หน้าวิดีโอสาธารณะ · ตัวเลือกการดาวน์โหลด</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="ข้อเสนอการดาวน์โหลดโดยไม่มีเมนู" loading="lazy">
      <figcaption>ข้อเสนอการดาวน์โหลดเคยให้ไฟล์เริ่มต้นในคลิกเดียว</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="ตัวเลือกการดาวน์โหลดสำหรับวิดีโอสาธารณะ">
      <figcaption><h3>คุณภาพและเสียง</h3><p>เลือกสูงสุด 360p หรือ 720p หรือขอเฉพาะเสียง ลองเมนูในตัวดูตัวอย่างนี้ ระบบจะไม่เริ่มการดาวน์โหลด</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="ลูกศรข้างข้อเสนอการดาวน์โหลดปกติ" loading="lazy">
      <figcaption><h3>คงค่าเริ่มต้น</h3><p>ปุ่มหลักยังคงขอไฟล์เริ่มต้น ในโพสต์สาธารณะที่รองรับ ลูกศรจะปรากฏเมื่อใช้บริการดาวน์โหลดในตัวพร้อมใช้งาน</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">การเปลี่ยนแปลงเรื่องการแบ่งปัน</h2>
  <p>ช่วยปรับปรุง WebBrain ปิดไว้เป็นค่าเริ่มต้น คุณเลือกเข้าร่วมได้ในระหว่างตั้งค่าหรือที่ การตั้งค่า → ขั้นสูง หากคุณเข้าร่วม ภาพหน้าจอที่เข้าเกณฑ์จะถูกเก็บโดยไม่ปิดบังข้อมูล WebBrain จะข้ามการจับภาพเมื่อตรวจพบช่องข้อมูลที่ละเอียดอ่อนหรือการสนทนาส่วนตัว <a href="/privacy">อ่านนโยบายความเป็นส่วนตัว</a>.</p>
  <p class="origin">ภาพหน้าจอ Chrome เหล่านี้ใช้ข้อมูลตัวอย่างและคำตอบจากโมเดลตัวอย่าง หน้า แหล่งที่มาและ PDF แบบเดิมมาจากตัวดูตัวอย่างสำหรับนักพัฒนา เมนูวิดีโอโต้ตอบได้ตรงนี้ แต่จะไม่ดาวน์โหลดไฟล์</p>
</section>
