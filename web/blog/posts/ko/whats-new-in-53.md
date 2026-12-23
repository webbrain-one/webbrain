---
title: 53.0.0의 새로운 기능
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: 페이지에서 인용문 확인하기부터 스크린샷 마크업, 프롬프트 재사용까지, Chrome 및 Firefox용 WebBrain 53.0.0의 여섯 가지 변경 사항을 살펴보세요.
excerpt: 페이지 작업, 번역, PDF 탐색, 스크린샷 마크업, 저장한 프롬프트, 동영상 다운로드의 이전 화면과 새 화면을 나란히 비교해 보세요.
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
lede: Chrome 및 Firefox용 WebBrain의 여섯 가지 변경 사항을 살펴보세요. 스크린샷을 선택하면 두 버전을 나란히 볼 수 있습니다.
---

<section id="extension" class="grid" aria-label="확장 프로그램 변경 사항">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">페이지 작업</h2>
      <p class="origin">사이드 패널 · 기록 옆</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="기록과 새 채팅이 있는 채팅 도구모음" loading="lazy">
      <figcaption>이전에는 대화를 시작하면 페이지 제안이 사라졌습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="채팅 위에 열린 페이지 작업 메뉴">
      <figcaption><h3>메뉴 열기</h3><p>기록 옆의 페이지 아이콘을 클릭하면 채팅을 떠나지 않고 이 페이지의 도구로 돌아갈 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="인용이 포함된 답변 아래에 있는 페이지에 표시" loading="lazy">
      <figcaption><h3>인용문 찾기</h3><p>답변 아래에서 페이지에 표시를 선택하면 원문에서 정확한 표현을 찾을 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="일치하는 문장과 이러한 주장 확인 버튼" loading="lazy">
      <figcaption><h3>주장 확인하기</h3><p>일치하는 지문을 선택해 문맥 속에서 읽어 보세요. 이러한 주장 확인을 사용하면 답변의 근거에 대해 물어볼 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="비교를 위해 선택한 두 저장된 지문" loading="lazy">
      <figcaption><h3>지문 비교하기</h3><p>각 사이트에서 지문을 저장하세요. 저장된 선택 항목에서 둘에서 여섯 개를 골라 차이점을 물어보세요. 비교에는 선택한 발췌문과 출처 정보만 포함됩니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="페이지 가이드 투어의 첫 정차 지점" loading="lazy">
      <figcaption><h3>섹션별로 읽기</h3><p>이 페이지 안내하기를 선택하면 제목이나 PDF 페이지 사이를 이동할 수 있습니다. 아무 섹션에서나 멈춰 그 섹션에 대해 질문할 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="이동 주소와 주변 텍스트가 있는 미리보기" loading="lazy">
      <figcaption><h3>링크 미리보기</h3><p>링크가 어디로 가는지 확인하고 주변 텍스트를 읽은 뒤, 이동할지 결정하세요.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="검토할 준비가 된 교통량 차트의 선택 영역" loading="lazy">
      <figcaption><h3>영역 설명하기</h3><p>차트나 그림 주위에 상자를 그리세요. 이미지 지원 모델에 보내기 전에 잘라낸 영역을 초안에서 검토할 수 있습니다.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="복사 및 저장이 없는 이전 선택 메뉴" loading="lazy">
      <figcaption>이전 선택 메뉴는 질문과 다시 쓰기를 제공했습니다. 인용문을 출처와 함께 보관하려면 별도 단계가 필요했습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="선택한 지문의 복사 및 저장 메뉴" loading="lazy">
      <figcaption><h3>출처와 함께 복사</h3><p>텍스트를 선택하고 기타 → 복사 및 저장을 여세요. 인용문을 출처와 함께 보관하거나, Markdown으로 복사하거나, 이 기기에 저장할 수 있습니다.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">번역 및 글쓰기</h2>
      <p class="origin">텍스트 선택 · 번역 또는 교정</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="결과 하나만 표시하던 이전 번역 카드" loading="lazy">
      <figcaption>이전 카드는 번역 하나와 후속 질문 입력란을 표시했습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="용법 메모가 있는 두 영어 번역">
      <figcaption><h3>대체 번역</h3><p>"atmosphere"와 "mood" 중 무엇이 더 맞을까요? 대체 번역을 선택하면 서로 다른 번역과 각각의 사용 시점을 볼 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="스타일 메뉴가 있는 표준 번역" loading="lazy">
      <figcaption><h3>표준 번역</h3><p>언어와 스타일을 선택한 뒤 결과를 복사하세요. 이 카드에서 이미 시도한 스타일로 돌아가면 그 답변을 다시 볼 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="정의와 예문이 있는 사전 보기" loading="lazy">
      <figcaption><h3>사전</h3><p>120자 이내의 단어 또는 구절에는 사전을 선택해 모델에 정의와 예를 요청하세요.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="다시 쓰기가 하나뿐이던 이전 교정 카드" loading="lazy">
      <figcaption>이전 교정은 글쓰기 스타일 선택 없이 수정안 하나를 제안했습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="공원에 대한 문장의 짧은 다시 쓰기" loading="lazy">
      <figcaption><h3>초안 다듬기</h3><p>문장을 더 명확하게, 더 짧게, 더 격식 있게, 또는 더 친근하게 바꿔보세요. 지원되는 텍스트 입력란에서는 제안을 검토하는 동안 원본 초안이 그대로 유지됩니다.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="조기 미리보기">
    <div class="row">
      <h2 id="sources-title">출처 및 PDF</h2>
      <p class="origin">저장한 링크 · 참고문헌 · PDF 뷰어</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="체크박스가 없던 이전 링크 목록 미리보기" loading="lazy">
      <figcaption>조기 미리보기에서는 링크를 검색하고 이동 대상을 하나씩 확인할 수 있었습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="목록에서 선택된 세 개의 공개 링크">
      <figcaption><h3>여러 링크 저장</h3><p>링크 미리보기에서 여러 링크를 한 번에 선택하세요. 이 기기에 최대 100개의 공개 링크를 저장하고 읽기 목록을 Markdown으로 복사할 수 있습니다.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="저장된 선택이 하나 있던 이전 미리보기" loading="lazy">
      <figcaption>저장한 지문에는 출처 링크가 있었습니다. 참고문헌을 한꺼번에 복사하는 방법은 없었습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="참고문헌 형식과 본문 내 인용 옵션" loading="lazy">
      <figcaption><h3>지문 인용하기</h3><p>참고문헌을 APA, MLA, BibTeX 또는 Markdown으로 복사하세요. 본문 내 인용을 작성할 수도 있습니다. 인용하기 전에 이름, 날짜, 페이지 번호를 확인하세요.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="이전 PDF 뷰어에 표시된 그림" loading="lazy">
      <figcaption>참고문헌을 따라간 뒤에는 읽고 있던 페이지로 돌아가는 방법을 직접 찾아야 했습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="3페이지의 그림 아래에 있는 1페이지로 돌아가기" loading="lazy">
      <figcaption><h3>내 페이지로 돌아가기</h3><p>그림이나 인용을 따라간 뒤 페이지로 돌아가기를 선택하세요. 최대 100페이지의 텍스트 PDF에서는 WebBrain이 고유한 번호가 매겨진 참고문헌과 영어 그림·표 레이블도 찾을 수 있습니다.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">스크린샷 마크업</h2>
      <p class="origin">스크린샷 미리보기 · 마크업</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="스크린샷 아래에 있는 다른 이름으로 저장 버튼" loading="lazy">
      <figcaption>원본 PNG를 저장해 다른 앱에서 열어 마크업할 수 있었습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="강조된 합계, 화살표, 가려진 주소가 있는 차트">
      <figcaption><h3>사본에 마크업</h3><p>급증 지점을 가리키고, 숫자를 강조하고, 세부를 가리세요. PNG 사본 내보내기가 편집 내용을 저장합니다. 원본과 이미 채팅에 첨부된 이미지는 그대로 유지됩니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="미리보기의 다른 이름으로 저장 옆에 있는 마크업" loading="lazy">
      <figcaption><h3>편집기 열기</h3><p>/screenshot을 실행하고 다른 이름으로 저장 옆의 마크업을 선택하세요. 방향키로 그리고 Ctrl+Z 또는 Cmd+Z로 실행 취소할 수 있습니다.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">저장한 프롬프트</h2>
      <p class="origin">메시지 상자 · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="/pr에 대한 이전 명령 제안" loading="lazy">
      <figcaption>/pr을 입력하면 progress, print 같은 기존 명령이 제안됐을 뿐, 반복 사용하는 프롬프트는 직접 붙여넣어야 했습니다.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="주간 보고서와 회의록용 저장된 프롬프트">
      <figcaption><h3>프롬프트 라이브러리</h3><p>이 기기에 최대 50개의 프롬프트를 저장하세요. 이름이나 프롬프트 내 구문으로 검색한 뒤 초안에 삽입하세요.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="/prompts를 포함한 명령 제안" loading="lazy">
      <figcaption><h3>프롬프트 찾기</h3><p>/prompts를 입력하면 라이브러리가 열립니다. /prompts weekly처럼 검색어를 추가하면 결과를 좁힐 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="주간 교통량 보고서의 지침을 편집하는 모습" loading="lazy">
      <figcaption><h3>지침 편집</h3><p>프롬프트에 이름을 지정하고 재사용할 지침을 저장하세요. 나중에 편집하거나 삭제할 수 있습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="메시지 상자에 들어간 주간 보고서 프롬프트" loading="lazy">
      <figcaption><h3>보내기 전에 검토</h3><p>삽입을 선택하면 텍스트가 메시지 상자에 들어갑니다. 날짜를 조정하거나 현재 페이지에 대한 질문을 추가한 뒤 직접 보내세요.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">동영상 다운로드</h2>
      <p class="origin">공개 동영상 페이지 · 다운로드 옵션</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="메뉴가 없는 다운로드 제안" loading="lazy">
      <figcaption>이전 다운로드 제안은 클릭 한 번으로 기본 파일을 제공했습니다.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="공개 동영상의 다운로드 옵션">
      <figcaption><h3>품질과 오디오</h3><p>360p 또는 720p 상한을 선택하거나 오디오만 요청하세요. 이 미리보기에서 메뉴를 시험해 보세요. 다운로드는 시작되지 않습니다.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="일반 다운로드 제안 옆의 화살표" loading="lazy">
      <figcaption><h3>기본값 유지</h3><p>주요 버튼은 여전히 기본 파일을 요청합니다. 지원되는 공개 게시물에서는 내장 다운로드 서비스를 사용할 수 있을 때 화살표가 표시됩니다.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">공유 설정 변경</h2>
  <p>WebBrain 개선 도움은 기본적으로 꺼져 있습니다. 설정 중 또는 설정 → 고급에서 옵트인할 수 있습니다. 옵트인하면 대상 스크린샷이 마스킹 없이 저장됩니다. WebBrain은 민감한 입력란이나 개인 대화를 감지하면 캡처를 건너뜁니다. <a href="/privacy">개인정보 처리방침 읽기</a>.</p>
  <p class="origin">이 Chrome 스크린샷은 샘플 데이터와 예시 모델 답변을 사용합니다. 이전 출처 및 PDF 화면은 개발 미리보기에서 가져온 것입니다. 동영상 메뉴는 여기서 작동하지만 파일을 다운로드하지는 않습니다.</p>
</section>
