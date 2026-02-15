```xml
<?xml version="1.0" encoding="UTF-8"?>
<uiux_spec>
  <meta>
    <source_file>상세서.md</source_file>
    <encoding>UTF-8</encoding>
    <stats headings="38" tables="31" rows="242" />
    <generated_at>2026-02-15T00:21:09+09:00</generated_at>
    <skills>
      <skill>ui-ux-pro-max</skill>
      <skill>writing-clearly-and-concisely</skill>
      <skill>prompt-engineering</skill>
    </skills>
    <preamble>&lt;!-- 적용 스킬: ui-ux-pro-max(모바일 UX/A11y 기준), writing-clearly-and-concisely(명확한 문장/규칙), prompt-engineering(표 중심 템플릿 일관화) --&gt;</preamble>
  </meta>
  <sections>
    <section title="신분증 촬영·자동보정 앱 UI/UX 상세서 (상세서.md)">
      <sections>
        <section number="0" title="요약">
          <tables>
            <table>
              <columns>
                <column key="item" label="항목" />
                <column key="value" label="값(HEX·px·ms)" />
                <column key="usage" label="사용처" />
                <column key="rule" label="규칙" />
              </columns>
              <rows>
                <row>
                  <item>목표</item>
                  <value>촬영 성공률 ≥ 95% (QA 기준)</value>
                  <usage>전체 UX</usage>
                  <rule>빛반사/초점/각도/프레임 조건을 **시각적 상태 + 자동촬영**으로 안내</rule>
                </row>
                <row>
                  <item>핵심 UX</item>
                  <value>촬영 화면 “집중 모드”</value>
                  <usage>촬영 플로우</usage>
                  <rule>촬영 화면은 **검은 배경 + 최소 UI**, 안내는 칩/짧은 문장으로 제한</rule>
                </row>
                <row>
                  <item>개인정보 고지</item>
                  <value>전송 후 로컬 미보관(가정)</value>
                  <usage>업로드/완료 화면</usage>
                  <rule>고지 문구는 2줄 이내, 링크(자세히) 제공</rule>
                </row>
                <row>
                  <item>인터페이스(공개 규칙)</item>
                  <value>토큰 기반(색/타이포/간격)</value>
                  <usage>디자인↔개발</usage>
                  <rule>디자인/개발은 아래 **토큰 키**를 동일하게 사용(변수/상수화)</rule>
                </row>
              </rows>
            </table>
          </tables>
        </section>
        <section number="1" title="화면/플로우 정의(구현 기준)">
          <tables>
            <table>
              <columns>
                <column key="item" label="항목" />
                <column key="value" label="값(HEX·px·ms)" />
                <column key="usage" label="사용처" />
                <column key="rule" label="규칙" />
              </columns>
              <rows>
                <row>
                  <item>화면 01</item>
                  <value>권한 안내/요청</value>
                  <usage>첫 실행</usage>
                  <rule>카메라 권한 미허용 시 촬영 진입 불가, 설정 이동 CTA 제공</rule>
                </row>
                <row>
                  <item>화면 02</item>
                  <value>촬영(카메라)</value>
                  <usage>메인</usage>
                  <rule>프레임 오버레이 + 품질 칩(빛/초점/각도/프레임) + 자동촬영</rule>
                </row>
                <row>
                  <item>화면 03</item>
                  <value>결과 확인(리뷰)</value>
                  <usage>촬영 후</usage>
                  <rule>“재촬영/사용하기” 2-CTA, 확대/크롭 재검출은 선택(기본 off)</rule>
                </row>
                <row>
                  <item>화면 04</item>
                  <value>업로드 진행</value>
                  <usage>전송 중</usage>
                  <rule>진행률(%) + 남은 시간(선택) + 취소(선택)</rule>
                </row>
                <row>
                  <item>화면 05</item>
                  <value>완료/실패</value>
                  <usage>전송 후</usage>
                  <rule>성공: 접수번호/완료 안내, 실패: 재시도/고객센터/네트워크 점검</rule>
                </row>
                <row>
                  <item>화면 06</item>
                  <value>설정/도움말</value>
                  <usage>서브</usage>
                  <rule>공지/버전/개인정보 처리방침 링크, 권한/업로드 설정</rule>
                </row>
                <row>
                  <item>Admin 01</item>
                  <value>로그인</value>
                  <usage>관리자 웹</usage>
                  <rule>SSO/계정 로그인(가정), 실패 시 구체 오류</rule>
                </row>
                <row>
                  <item>Admin 02</item>
                  <value>목록(Table)</value>
                  <usage>관리자 웹</usage>
                  <rule>필터/검색/페이지네이션, 다운로드 액션</rule>
                </row>
                <row>
                  <item>Admin 03</item>
                  <value>상세</value>
                  <usage>관리자 웹</usage>
                  <rule>이미지 미리보기 + 메타 + 다운로드 + 상태 표기</rule>
                </row>
                <row>
                  <item>Admin 04</item>
                  <value>공지/버전 관리</value>
                  <usage>관리자 웹</usage>
                  <rule>공지 CRUD, 최소 버전/강제 업데이트 토글(가정)</rule>
                </row>
              </rows>
            </table>
          </tables>
        </section>
        <section number="2" title="디자인 토큰(Design Tokens)">
          <sections>
            <section number="2-1" title="Color (Light 기본 + 촬영 화면 Dark 고정)">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>color.brand.primary</item>
                      <value>#2563EB</value>
                      <usage>Primary Button, 링크</usage>
                      <rule>**주요 행동 1개/화면** 원칙(동시 다중 Primary 금지)</rule>
                    </row>
                    <row>
                      <item>color.brand.primary.hover</item>
                      <value>#1D4ED8</value>
                      <usage>버튼 hover</usage>
                      <rule>hover는 **포인터/웹(Admin)** 기준. 모바일은 pressed=active로 대체</rule>
                    </row>
                    <row>
                      <item>color.brand.primary.active</item>
                      <value>#1E40AF</value>
                      <usage>버튼 active</usage>
                      <rule>눌림 시 색 변화만(레이아웃 변형/스케일 금지)</rule>
                    </row>
                    <row>
                      <item>color.semantic.success</item>
                      <value>#16A34A</value>
                      <usage>“조건 OK”, 성공 토스트</usage>
                      <rule>성공 메시지는 1회 노출(토스트 4s)</rule>
                    </row>
                    <row>
                      <item>color.semantic.warning</item>
                      <value>#F59E0B</value>
                      <usage>“주의 필요”</usage>
                      <rule>경고는 행동 유도 문구 포함(예: “빛반사를 줄여주세요”)</rule>
                    </row>
                    <row>
                      <item>color.semantic.danger</item>
                      <value>#DC2626</value>
                      <usage>오류, 실패 토스트</usage>
                      <rule>오류는 원인+해결(1문장) 제공</rule>
                    </row>
                    <row>
                      <item>color.text.primary</item>
                      <value>#0F172A</value>
                      <usage>본문/타이틀(라이트)</usage>
                      <rule>본문 대비 4.5:1 이상 유지</rule>
                    </row>
                    <row>
                      <item>color.text.secondary</item>
                      <value>#475569</value>
                      <usage>보조 텍스트</usage>
                      <rule>보조 텍스트 최소 14px 이상</rule>
                    </row>
                    <row>
                      <item>color.text.inverse</item>
                      <value>#FFFFFF</value>
                      <usage>다크/촬영 화면 텍스트</usage>
                      <rule>촬영 화면은 텍스트 대비 4.5:1 이상</rule>
                    </row>
                    <row>
                      <item>color.surface.base</item>
                      <value>#FFFFFF</value>
                      <usage>카드/모달 배경</usage>
                      <rule>기본 배경은 흰색, 보더로 구획</rule>
                    </row>
                    <row>
                      <item>color.surface.alt</item>
                      <value>#F8FAFC</value>
                      <usage>페이지 배경</usage>
                      <rule>큰 면적에만 사용(카드 내부 금지)</rule>
                    </row>
                    <row>
                      <item>color.border.default</item>
                      <value>#E2E8F0</value>
                      <usage>입력/카드 보더</usage>
                      <rule>1px 고정(가변 금지)</rule>
                    </row>
                    <row>
                      <item>color.border.focus</item>
                      <value>#93C5FD</value>
                      <usage>포커스 링</usage>
                      <rule>두께 2px, 외곽(outside) 표시</rule>
                    </row>
                    <row>
                      <item>color.overlay.scrim</item>
                      <value>#00000099</value>
                      <usage>모달/드로어 스크림</usage>
                      <rule>불투명도 고정(0.6), 탭 시 닫기 기본 on</rule>
                    </row>
                    <row>
                      <item>color.camera.bg</item>
                      <value>#0B1220</value>
                      <usage>촬영 화면 배경</usage>
                      <rule>촬영 화면은 **항상 다크**(다른 화면 테마와 독립)</rule>
                    </row>
                    <row>
                      <item>color.camera.frame.idle</item>
                      <value>#FFFFFFCC</value>
                      <usage>프레임 기본</usage>
                      <rule>프레임은 코너 강조(라운드)</rule>
                    </row>
                    <row>
                      <item>color.camera.frame.ok</item>
                      <value>#22C55E</value>
                      <usage>조건 충족</usage>
                      <rule>조건 모두 OK 시만 ok 색상 적용</rule>
                    </row>
                    <row>
                      <item>color.camera.frame.bad</item>
                      <value>#EF4444</value>
                      <usage>조건 미충족</usage>
                      <rule>한 가지라도 Fail이면 bad</rule>
                    </row>
                    <row>
                      <item>color.camera.glare.mask</item>
                      <value>#EF444433</value>
                      <usage>빛반사 영역 하이라이트</usage>
                      <rule>반사 영역만 반투명 마스크로 표시(과도한 시야 방해 금지)</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="2-2" title="Typography">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>font.family.base</item>
                      <value>iOS: SF Pro / Android: Roboto + Noto Sans KR</value>
                      <usage>전체</usage>
                      <rule>시스템 폰트 우선(렌더링/가독성)</rule>
                    </row>
                    <row>
                      <item>type.display</item>
                      <value>24px / 700 / LH 32px</value>
                      <usage>큰 타이틀</usage>
                      <rule>1줄 권장(최대 2줄)</rule>
                    </row>
                    <row>
                      <item>type.h1</item>
                      <value>20px / 700 / LH 28px</value>
                      <usage>화면 제목</usage>
                      <rule>촬영 화면 제목은 숨김 또는 1줄</rule>
                    </row>
                    <row>
                      <item>type.h2</item>
                      <value>18px / 600 / LH 26px</value>
                      <usage>섹션 헤더</usage>
                      <rule>카드 상단에만 사용</rule>
                    </row>
                    <row>
                      <item>type.body</item>
                      <value>16px / 400 / LH 24px</value>
                      <usage>본문</usage>
                      <rule>모바일 본문 최소 16px 유지</rule>
                    </row>
                    <row>
                      <item>type.bodyStrong</item>
                      <value>16px / 600 / LH 24px</value>
                      <usage>강조 텍스트</usage>
                      <rule>색상만으로 강조 금지(굵기 병행)</rule>
                    </row>
                    <row>
                      <item>type.caption</item>
                      <value>12px / 400 / LH 16px</value>
                      <usage>힌트/라벨</usage>
                      <rule>촬영 안내 문구는 caption 금지(최소 14px 권장)</rule>
                    </row>
                    <row>
                      <item>type.label</item>
                      <value>14px / 500 / LH 20px</value>
                      <usage>버튼/칩</usage>
                      <rule>버튼 라벨은 14px 이상</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="2-3" title="Spacing (4px 스케일)">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>space.0</item>
                      <value>0px</value>
                      <usage>공백</usage>
                      <rule>임의 값 금지(토큰만 사용)</rule>
                    </row>
                    <row>
                      <item>space.1</item>
                      <value>4px</value>
                      <usage>미세 간격</usage>
                      <rule>아이콘-텍스트 간</rule>
                    </row>
                    <row>
                      <item>space.2</item>
                      <value>8px</value>
                      <usage>기본 간격</usage>
                      <rule>폼 요소 간</rule>
                    </row>
                    <row>
                      <item>space.3</item>
                      <value>12px</value>
                      <usage>중간 간격</usage>
                      <rule>카드 내부</rule>
                    </row>
                    <row>
                      <item>space.4</item>
                      <value>16px</value>
                      <usage>기본 패딩</usage>
                      <rule>화면 좌우 기본</rule>
                    </row>
                    <row>
                      <item>space.5</item>
                      <value>20px</value>
                      <usage>섹션 간</usage>
                      <rule>리스트 아이템</rule>
                    </row>
                    <row>
                      <item>space.6</item>
                      <value>24px</value>
                      <usage>큰 간격</usage>
                      <rule>CTA 상단 분리</rule>
                    </row>
                    <row>
                      <item>space.8</item>
                      <value>32px</value>
                      <usage>섹션 분리</usage>
                      <rule>화면 주요 블록</rule>
                    </row>
                    <row>
                      <item>space.10</item>
                      <value>40px</value>
                      <usage>여백</usage>
                      <rule>빈 상태/완료 화면</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="2-4" title="Radius">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>radius.xs</item>
                      <value>6px</value>
                      <usage>작은 칩/태그</usage>
                      <rule>텍스트 칩에만</rule>
                    </row>
                    <row>
                      <item>radius.sm</item>
                      <value>10px</value>
                      <usage>Input</usage>
                      <rule>입력창 기본</rule>
                    </row>
                    <row>
                      <item>radius.md</item>
                      <value>14px</value>
                      <usage>Button, Card</usage>
                      <rule>버튼/카드 기본</rule>
                    </row>
                    <row>
                      <item>radius.lg</item>
                      <value>20px</value>
                      <usage>Modal/BottomSheet</usage>
                      <rule>모달/드로어 상단 라운드</rule>
                    </row>
                    <row>
                      <item>radius.cameraFrame</item>
                      <value>12px</value>
                      <usage>촬영 프레임</usage>
                      <rule>프레임 코너 라운드 고정</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="2-5" title="Shadow / Elevation">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>shadow.sm</item>
                      <value>0px 1px 2px rgba(15,23,42,0.08)</value>
                      <usage>카드/입력</usage>
                      <rule>라이트 테마에서만</rule>
                    </row>
                    <row>
                      <item>shadow.md</item>
                      <value>0px 6px 16px rgba(15,23,42,0.12)</value>
                      <usage>모달/드로어</usage>
                      <rule>스크림과 함께 사용</rule>
                    </row>
                    <row>
                      <item>shadow.focusRing</item>
                      <value>0px 0px 0px 2px #93C5FD</value>
                      <usage>포커스</usage>
                      <rule>입력/버튼 공통</rule>
                    </row>
                    <row>
                      <item>elevation.android.sm(가정)</item>
                      <value>2</value>
                      <usage>카드</usage>
                      <rule>Android는 elevation으로 대체</rule>
                    </row>
                    <row>
                      <item>elevation.android.md(가정)</item>
                      <value>6</value>
                      <usage>모달</usage>
                      <rule>과도한 그림자 금지</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="2-6" title="Motion">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>motion.duration.fast</item>
                      <value>120ms</value>
                      <usage>프레스/상태</usage>
                      <rule>미세 전환(pressed)</rule>
                    </row>
                    <row>
                      <item>motion.duration.base</item>
                      <value>180ms</value>
                      <usage>hover/focus/색 전환</usage>
                      <rule>기본 전환</rule>
                    </row>
                    <row>
                      <item>motion.duration.slow</item>
                      <value>240ms</value>
                      <usage>모달/드로어</usage>
                      <rule>진입/퇴장</rule>
                    </row>
                    <row>
                      <item>motion.duration.toast</item>
                      <value>160ms</value>
                      <usage>토스트 등장</usage>
                      <rule>슬라이드+페이드</rule>
                    </row>
                    <row>
                      <item>motion.autoCapture.countdown</item>
                      <value>1000ms</value>
                      <usage>자동촬영 카운트다운</usage>
                      <rule>조건 OK 800ms 유지 후 시작(아래 규칙 참조)</rule>
                    </row>
                    <row>
                      <item>motion.easing.standard</item>
                      <value>cubic-bezier(0.2,0,0,1)</value>
                      <usage>전체</usage>
                      <rule>easeInOut 대체</rule>
                    </row>
                    <row>
                      <item>motion.reduce(가정)</item>
                      <value>prefers-reduced-motion</value>
                      <usage>전체</usage>
                      <rule>설정/OS 감지 시 모션 최소화(페이드만)</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="2-7" title="Z-Index">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>z.base</item>
                      <value>0</value>
                      <usage>기본 레이어</usage>
                      <rule>기본 콘텐츠</rule>
                    </row>
                    <row>
                      <item>z.header</item>
                      <value>10</value>
                      <usage>상단바/하단바</usage>
                      <rule>촬영 화면 컨트롤</rule>
                    </row>
                    <row>
                      <item>z.overlay</item>
                      <value>20</value>
                      <usage>안내 오버레이/툴팁</usage>
                      <rule>카메라 위</rule>
                    </row>
                    <row>
                      <item>z.modal</item>
                      <value>30</value>
                      <usage>모달</usage>
                      <rule>포커스 트랩</rule>
                    </row>
                    <row>
                      <item>z.toast</item>
                      <value>40</value>
                      <usage>토스트</usage>
                      <rule>항상 최상단(시스템 제외)</rule>
                    </row>
                    <row>
                      <item>z.system</item>
                      <value>50</value>
                      <usage>권한/시스템 다이얼로그</usage>
                      <rule>앱에서 제어 불가</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
          </sections>
        </section>
        <section number="3" title="레이아웃 규칙">
          <sections>
            <section number="3-1" title="브레이크포인트">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>bp.mobileS</item>
                      <value>320px</value>
                      <usage>최소 대응</usage>
                      <rule>가로 스크롤 금지</rule>
                    </row>
                    <row>
                      <item>bp.mobileM</item>
                      <value>360px</value>
                      <usage>Android 기준</usage>
                      <rule>기본 QA 폭</rule>
                    </row>
                    <row>
                      <item>bp.mobileL</item>
                      <value>414px</value>
                      <usage>iPhone Plus/Max</usage>
                      <rule>텍스트 줄바꿈 확인</rule>
                    </row>
                    <row>
                      <item>bp.tablet</item>
                      <value>768px</value>
                      <usage>태블릿</usage>
                      <rule>Admin 웹/태블릿 대응</rule>
                    </row>
                    <row>
                      <item>bp.desktop</item>
                      <value>1024px</value>
                      <usage>Admin 웹</usage>
                      <rule>사이드 네비 표시</rule>
                    </row>
                    <row>
                      <item>bp.desktopL</item>
                      <value>1440px</value>
                      <usage>Admin 웹</usage>
                      <rule>max-width 적용</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="3-2" title="그리드/컨테이너">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>app.container.paddingX</item>
                      <value>16px</value>
                      <usage>앱 화면</usage>
                      <rule>기본 좌우 패딩(가정)</rule>
                    </row>
                    <row>
                      <item>app.safeArea.top/bottom</item>
                      <value>OS inset</value>
                      <usage>iOS/Android</usage>
                      <rule>촬영 화면 하단 CTA는 safe-area 포함</rule>
                    </row>
                    <row>
                      <item>app.grid.columns</item>
                      <value>4</value>
                      <usage>앱</usage>
                      <rule>4컬럼 기반, 컴포넌트는 4/2 컬럼 스팬만</rule>
                    </row>
                    <row>
                      <item>app.grid.gutter</item>
                      <value>12px</value>
                      <usage>앱</usage>
                      <rule>카드/리스트 간격</rule>
                    </row>
                    <row>
                      <item>admin.maxWidth</item>
                      <value>1280px</value>
                      <usage>Admin 웹</usage>
                      <rule>중앙 정렬, 양쪽 24px 패딩</rule>
                    </row>
                    <row>
                      <item>admin.grid.columns</item>
                      <value>12</value>
                      <usage>Admin 웹</usage>
                      <rule>표/필터 레이아웃</rule>
                    </row>
                    <row>
                      <item>admin.grid.gutter</item>
                      <value>24px</value>
                      <usage>Admin 웹</usage>
                      <rule>데스크톱 가독성</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="3-3" title="스크롤/고정 규칙">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>촬영 화면 스크롤</item>
                      <value>금지</value>
                      <usage>카메라</usage>
                      <rule>촬영 화면은 스크롤 없음(고정 UI만)</rule>
                    </row>
                    <row>
                      <item>CTA 고정</item>
                      <value>하단 고정</value>
                      <usage>리뷰/업로드</usage>
                      <rule>하단 CTA는 고정, 콘텐츠는 그 위로 스크롤</rule>
                    </row>
                    <row>
                      <item>키보드 회피</item>
                      <value>자동</value>
                      <usage>입력 화면</usage>
                      <rule>입력 포커스 시 CTA가 키보드에 가리지 않게 이동</rule>
                    </row>
                    <row>
                      <item>리스트 성능</item>
                      <value>가상화(가정)</value>
                      <usage>Admin/목록</usage>
                      <rule>200건 이상 시 가상 스크롤 고려</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
          </sections>
        </section>
        <section number="4" title="촬영(카메라) 전용 UI 규격">
          <sections>
            <section number="4-1" title="신분증 프레임(오버레이)">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>ID 비율</item>
                      <value>1.586:1</value>
                      <usage>프레임</usage>
                      <rule>ISO ID-1(85.6×53.98mm) 비율 고정</rule>
                    </row>
                    <row>
                      <item>frame.marginX</item>
                      <value>16px</value>
                      <usage>촬영 화면</usage>
                      <rule>프레임 너비 = viewportW - (2×16px)</rule>
                    </row>
                    <row>
                      <item>frame.height</item>
                      <value>width / 1.586</value>
                      <usage>촬영 화면</usage>
                      <rule>세로 공간 부족 시 프레임 marginY를 우선 축소</rule>
                    </row>
                    <row>
                      <item>frame.stroke</item>
                      <value>2px</value>
                      <usage>프레임 테두리</usage>
                      <rule>상태에 따라 색만 변경</rule>
                    </row>
                    <row>
                      <item>frame.cornerRadius</item>
                      <value>12px</value>
                      <usage>프레임 코너</usage>
                      <rule>radius.cameraFrame 사용</rule>
                    </row>
                    <row>
                      <item>frame.maskOutside</item>
                      <value>#00000080</value>
                      <usage>프레임 외부</usage>
                      <rule>외부 영역만 어둡게(내부 밝기 유지)</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="4-2" title="품질 상태(실시간 안내 칩)">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>상태 칩 위치</item>
                      <value>상단 중앙</value>
                      <usage>촬영 화면</usage>
                      <rule>Safe-area 아래 8px, 2줄 이내</rule>
                    </row>
                    <row>
                      <item>칩 크기</item>
                      <value>H 28px / px 12px</value>
                      <usage>촬영 화면</usage>
                      <rule>터치 요소 아님(정보 표시)</rule>
                    </row>
                    <row>
                      <item>칩 텍스트</item>
                      <value>14px</value>
                      <usage>촬영 화면</usage>
                      <rule>“초점 OK / 빛반사 있음”처럼 **짧게**</rule>
                    </row>
                    <row>
                      <item>상태 판단 표시</item>
                      <value>OK/FAIL</value>
                      <usage>촬영 화면</usage>
                      <rule>OK=success, FAIL=warning/danger 색상</rule>
                    </row>
                  </rows>
                </table>
              </tables>
              <sections>
                <section title="(권장) 상태 항목 4종(기본)">
                  <tables>
                    <table>
                      <columns>
                        <column key="item" label="항목" />
                        <column key="value" label="값(HEX·px·ms)" />
                        <column key="usage" label="사용처" />
                        <column key="rule" label="규칙" />
                      </columns>
                      <rows>
                        <row>
                          <item>상태 1</item>
                          <value>프레임(맞춤)</value>
                          <usage>촬영</usage>
                          <rule>신분증이 프레임 내에 충분히 들어오면 OK</rule>
                        </row>
                        <row>
                          <item>상태 2</item>
                          <value>수평/각도</value>
                          <usage>촬영</usage>
                          <rule>기울기 허용치(가정): ±4° 이내 OK</rule>
                        </row>
                        <row>
                          <item>상태 3</item>
                          <value>초점/흔들림</value>
                          <usage>촬영</usage>
                          <rule>흐림 감지 시 FAIL + “휴대폰을 고정하세요”</rule>
                        </row>
                        <row>
                          <item>상태 4</item>
                          <value>빛반사</value>
                          <usage>촬영</usage>
                          <rule>반사 감지 시 FAIL + 반사 영역 하이라이트</rule>
                        </row>
                      </rows>
                    </table>
                  </tables>
                </section>
              </sections>
            </section>
            <section number="4-3" title="자동 촬영(오토 캡처)">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>autoCapture.enable</item>
                      <value>기본 ON(가정)</value>
                      <usage>촬영 화면</usage>
                      <rule>사용자가 설정에서 끌 수 있음</rule>
                    </row>
                    <row>
                      <item>조건 유지 시간</item>
                      <value>800ms</value>
                      <usage>촬영 화면</usage>
                      <rule>4개 상태 모두 OK가 800ms 유지되면 카운트다운 시작</rule>
                    </row>
                    <row>
                      <item>카운트다운</item>
                      <value>1000ms</value>
                      <usage>촬영 화면</usage>
                      <rule>캡처 버튼 외곽 링으로 표시</rule>
                    </row>
                    <row>
                      <item>취소</item>
                      <value>탭/움직임 감지</value>
                      <usage>촬영 화면</usage>
                      <rule>조건 깨지면 즉시 취소 및 링 리셋</rule>
                    </row>
                    <row>
                      <item>피드백</item>
                      <value>햅틱 1회(가정)</value>
                      <usage>촬영 완료</usage>
                      <rule>자동 촬영 시 짧은 햅틱 + 셔터 사운드(설정 가능)</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="4-4" title="촬영 컨트롤 영역">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>상단바 높이</item>
                      <value>56px</value>
                      <usage>촬영 화면</usage>
                      <rule>좌: 닫기, 우: 플래시/도움말</rule>
                    </row>
                    <row>
                      <item>아이콘 크기</item>
                      <value>24px</value>
                      <usage>상단바</usage>
                      <rule>터치 영역은 44×44px 유지</rule>
                    </row>
                    <row>
                      <item>하단 컨트롤 높이</item>
                      <value>120px(가정)</value>
                      <usage>촬영 화면</usage>
                      <rule>캡처 버튼 + 상태 문구</rule>
                    </row>
                    <row>
                      <item>캡처 버튼</item>
                      <value>72px 원형</value>
                      <usage>촬영 화면</usage>
                      <rule>중앙 고정, 주변 16px 여백</rule>
                    </row>
                    <row>
                      <item>캡처 버튼 링</item>
                      <value>4px</value>
                      <usage>촬영 화면</usage>
                      <rule>자동촬영 진행 표시</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
          </sections>
        </section>
        <section number="5" title="컴포넌트 규격(공통)">
          <sections>
            <section number="5-1" title="Button">
              <sections>
                <section number="5-1-1" title="사이즈/구조">
                  <tables>
                    <table>
                      <columns>
                        <column key="item" label="항목" />
                        <column key="value" label="값(HEX·px·ms)" />
                        <column key="usage" label="사용처" />
                        <column key="rule" label="규칙" />
                      </columns>
                      <rows>
                        <row>
                          <item>Button/height/md</item>
                          <value>48px</value>
                          <usage>기본 버튼</usage>
                          <rule>최소 터치 44px 충족</rule>
                        </row>
                        <row>
                          <item>Button/height/sm</item>
                          <value>40px</value>
                          <usage>보조/툴바</usage>
                          <rule>텍스트 14px 유지</rule>
                        </row>
                        <row>
                          <item>Button/height/lg</item>
                          <value>56px</value>
                          <usage>하단 주요 CTA</usage>
                          <rule>리뷰/업로드 화면 하단</rule>
                        </row>
                        <row>
                          <item>Button/paddingX</item>
                          <value>16px</value>
                          <usage>전체</usage>
                          <rule>텍스트 길이 변동 대응</rule>
                        </row>
                        <row>
                          <item>Button/radius</item>
                          <value>14px</value>
                          <usage>전체</usage>
                          <rule>radius.md 고정</rule>
                        </row>
                        <row>
                          <item>Button/iconSize</item>
                          <value>20px</value>
                          <usage>아이콘+텍스트</usage>
                          <rule>아이콘 단독은 24px</rule>
                        </row>
                      </rows>
                    </table>
                  </tables>
                </section>
                <section number="5-1-2" title="상태(Primary)">
                  <tables>
                    <table>
                      <columns>
                        <column key="item" label="항목" />
                        <column key="value" label="값(HEX·px·ms)" />
                        <column key="usage" label="사용처" />
                        <column key="rule" label="규칙" />
                      </columns>
                      <rows>
                        <row>
                          <item>Button/Primary/default/bg</item>
                          <value>#2563EB</value>
                          <usage>주요 CTA</usage>
                          <rule>텍스트 #FFFFFF</rule>
                        </row>
                        <row>
                          <item>Button/Primary/hover/bg</item>
                          <value>#1D4ED8</value>
                          <usage>Admin 웹</usage>
                          <rule>duration 180ms</rule>
                        </row>
                        <row>
                          <item>Button/Primary/active/bg</item>
                          <value>#1E40AF</value>
                          <usage>pressed</usage>
                          <rule>스케일/바운스 금지</rule>
                        </row>
                        <row>
                          <item>Button/Primary/focus/ring</item>
                          <value>2px #93C5FD</value>
                          <usage>키보드</usage>
                          <rule>포커스 링은 항상 보이게</rule>
                        </row>
                        <row>
                          <item>Button/Primary/disabled/bg</item>
                          <value>#CBD5E1</value>
                          <usage>비활성</usage>
                          <rule>텍스트 #94A3B8</rule>
                        </row>
                        <row>
                          <item>Button/Primary/loading</item>
                          <value>spinner 16px / 180ms</value>
                          <usage>처리 중</usage>
                          <rule>버튼 폭 고정, 라벨 유지</rule>
                        </row>
                        <row>
                          <item>Button/Primary/error</item>
                          <value>border 1px #DC2626</value>
                          <usage>실패 직후</usage>
                          <rule>1회 120ms 흔들림(가정, reduced-motion 시 생략)</rule>
                        </row>
                      </rows>
                    </table>
                  </tables>
                </section>
                <section number="5-1-3" title="상태(Secondary / Ghost)">
                  <tables>
                    <table>
                      <columns>
                        <column key="item" label="항목" />
                        <column key="value" label="값(HEX·px·ms)" />
                        <column key="usage" label="사용처" />
                        <column key="rule" label="규칙" />
                      </columns>
                      <rows>
                        <row>
                          <item>Button/Secondary/default</item>
                          <value>bg #FFFFFF / border 1px #E2E8F0</value>
                          <usage>보조 CTA</usage>
                          <rule>텍스트 #0F172A</rule>
                        </row>
                        <row>
                          <item>Button/Secondary/hover</item>
                          <value>bg #F8FAFC</value>
                          <usage>Admin 웹</usage>
                          <rule>그림자 추가 금지</rule>
                        </row>
                        <row>
                          <item>Button/Secondary/active</item>
                          <value>bg #EEF2FF(가정)</value>
                          <usage>pressed</usage>
                          <rule>색 변화만</rule>
                        </row>
                        <row>
                          <item>Button/Secondary/focus</item>
                          <value>ring 2px #93C5FD</value>
                          <usage>키보드</usage>
                          <rule>공통</rule>
                        </row>
                        <row>
                          <item>Button/Secondary/disabled</item>
                          <value>bg #F1F5F9</value>
                          <usage>비활성</usage>
                          <rule>border #E2E8F0 유지</rule>
                        </row>
                        <row>
                          <item>Button/Secondary/loading</item>
                          <value>spinner 16px</value>
                          <usage>처리 중</usage>
                          <rule>라벨 유지</rule>
                        </row>
                        <row>
                          <item>Button/Secondary/error</item>
                          <value>border 1px #DC2626</value>
                          <usage>실패 직후</usage>
                          <rule>토스트/인라인 오류와 함께만 사용</rule>
                        </row>
                        <row>
                          <item>Button/Ghost/default</item>
                          <value>bg transparent</value>
                          <usage>툴바/텍스트 버튼</usage>
                          <rule>최소 터치 44×44 유지</rule>
                        </row>
                        <row>
                          <item>Button/Ghost/hover</item>
                          <value>bg #0B12201A(가정)</value>
                          <usage>Admin 웹</usage>
                          <rule>배경만 표시</rule>
                        </row>
                        <row>
                          <item>Button/Ghost/active</item>
                          <value>bg #0B122033(가정)</value>
                          <usage>pressed</usage>
                          <rule>촬영 화면에서 고정 위치</rule>
                        </row>
                        <row>
                          <item>Button/Ghost/focus</item>
                          <value>ring 2px #93C5FD</value>
                          <usage>키보드</usage>
                          <rule>아이콘 버튼 포함</rule>
                        </row>
                        <row>
                          <item>Button/Ghost/disabled</item>
                          <value>opacity 0.4</value>
                          <usage>비활성</usage>
                          <rule>클릭 불가</rule>
                        </row>
                        <row>
                          <item>Button/Ghost/loading</item>
                          <value>spinner 16px</value>
                          <usage>처리 중</usage>
                          <rule>텍스트 숨김 금지</rule>
                        </row>
                        <row>
                          <item>Button/Ghost/error</item>
                          <value>text #DC2626</value>
                          <usage>오류</usage>
                          <rule>위험 동작(삭제 등)에만</rule>
                        </row>
                      </rows>
                    </table>
                  </tables>
                </section>
              </sections>
            </section>
            <section number="5-2" title="Input">
              <sections>
                <section number="5-2-1" title="구조">
                  <tables>
                    <table>
                      <columns>
                        <column key="item" label="항목" />
                        <column key="value" label="값(HEX·px·ms)" />
                        <column key="usage" label="사용처" />
                        <column key="rule" label="규칙" />
                      </columns>
                      <rows>
                        <row>
                          <item>Input/height</item>
                          <value>48px</value>
                          <usage>로그인/검색</usage>
                          <rule>라벨은 위/왼쪽 고정(플로팅 금지, 가정)</rule>
                        </row>
                        <row>
                          <item>Input/padding</item>
                          <value>12px 14px</value>
                          <usage>전체</usage>
                          <rule>좌우 동일</rule>
                        </row>
                        <row>
                          <item>Input/radius</item>
                          <value>10px</value>
                          <usage>전체</usage>
                          <rule>radius.sm</rule>
                        </row>
                        <row>
                          <item>Input/font</item>
                          <value>16px</value>
                          <usage>전체</usage>
                          <rule>본문과 동일</rule>
                        </row>
                        <row>
                          <item>Input/border</item>
                          <value>1px #E2E8F0</value>
                          <usage>기본</usage>
                          <rule>색상만 변경(두께 고정)</rule>
                        </row>
                      </rows>
                    </table>
                  </tables>
                </section>
                <section number="5-2-2" title="상태">
                  <tables>
                    <table>
                      <columns>
                        <column key="item" label="항목" />
                        <column key="value" label="값(HEX·px·ms)" />
                        <column key="usage" label="사용처" />
                        <column key="rule" label="규칙" />
                      </columns>
                      <rows>
                        <row>
                          <item>Input/default</item>
                          <value>bg #FFFFFF / text #0F172A</value>
                          <usage>기본</usage>
                          <rule>placeholder #94A3B8(가정)</rule>
                        </row>
                        <row>
                          <item>Input/hover</item>
                          <value>border #CBD5E1</value>
                          <usage>Admin 웹</usage>
                          <rule>모바일은 미적용</rule>
                        </row>
                        <row>
                          <item>Input/active</item>
                          <value>border #93C5FD</value>
                          <usage>클릭/탭</usage>
                          <rule>focus와 동일 처리 가능</rule>
                        </row>
                        <row>
                          <item>Input/focus</item>
                          <value>ring 2px #93C5FD</value>
                          <usage>입력 중</usage>
                          <rule>에러와 동시일 때는 ring=error 우선</rule>
                        </row>
                        <row>
                          <item>Input/disabled</item>
                          <value>bg #F1F5F9 / text #94A3B8</value>
                          <usage>비활성</usage>
                          <rule>탭 불가</rule>
                        </row>
                        <row>
                          <item>Input/loading</item>
                          <value>trailing spinner 16px</value>
                          <usage>처리 중</usage>
                          <rule>입력 잠금(편집 불가)</rule>
                        </row>
                        <row>
                          <item>Input/error</item>
                          <value>border #DC2626 / helper 12px #DC2626</value>
                          <usage>유효성 실패</usage>
                          <rule>에러 문구는 “무엇/어떻게” 1문장</rule>
                        </row>
                      </rows>
                    </table>
                  </tables>
                </section>
              </sections>
            </section>
            <section number="5-3" title="Textarea">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>Textarea/minHeight</item>
                      <value>120px</value>
                      <usage>Admin 공지 작성</usage>
                      <rule>자동 리사이즈 허용(최대 240px, 가정)</rule>
                    </row>
                    <row>
                      <item>Textarea/padding</item>
                      <value>12px 14px</value>
                      <usage>전체</usage>
                      <rule>Input과 동일</rule>
                    </row>
                    <row>
                      <item>Textarea/default</item>
                      <value>bg #FFFFFF / border #E2E8F0</value>
                      <usage>기본</usage>
                      <rule>스크롤바는 내부에만</rule>
                    </row>
                    <row>
                      <item>Textarea/hover</item>
                      <value>border #CBD5E1</value>
                      <usage>Admin 웹</usage>
                      <rule>포인터 환경</rule>
                    </row>
                    <row>
                      <item>Textarea/active</item>
                      <value>border #93C5FD</value>
                      <usage>탭</usage>
                      <rule>focus와 동일</rule>
                    </row>
                    <row>
                      <item>Textarea/focus</item>
                      <value>ring 2px #93C5FD</value>
                      <usage>입력</usage>
                      <rule>공통</rule>
                    </row>
                    <row>
                      <item>Textarea/disabled</item>
                      <value>bg #F1F5F9</value>
                      <usage>비활성</usage>
                      <rule>편집 불가</rule>
                    </row>
                    <row>
                      <item>Textarea/loading</item>
                      <value>spinner 16px</value>
                      <usage>저장 중</usage>
                      <rule>저장 중 중복 제출 방지</rule>
                    </row>
                    <row>
                      <item>Textarea/error</item>
                      <value>border #DC2626</value>
                      <usage>오류</usage>
                      <rule>오류 위치 바로 아래에 문구</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="5-4" title="Card">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>Card/padding</item>
                      <value>16px</value>
                      <usage>리뷰/목록</usage>
                      <rule>내부 요소 간 space.2~4</rule>
                    </row>
                    <row>
                      <item>Card/radius</item>
                      <value>14px</value>
                      <usage>전체</usage>
                      <rule>radius.md</rule>
                    </row>
                    <row>
                      <item>Card/border</item>
                      <value>1px #E2E8F0</value>
                      <usage>전체</usage>
                      <rule>기본 보더</rule>
                    </row>
                    <row>
                      <item>Card/default</item>
                      <value>bg #FFFFFF / shadow.sm</value>
                      <usage>기본</usage>
                      <rule>그림자 남용 금지</rule>
                    </row>
                    <row>
                      <item>Card/hover</item>
                      <value>shadow.md(약하게)</value>
                      <usage>Admin 웹</usage>
                      <rule>hover 시 레이아웃 이동 금지</rule>
                    </row>
                    <row>
                      <item>Card/active</item>
                      <value>bg #F8FAFC</value>
                      <usage>pressed</usage>
                      <rule>색 변화만</rule>
                    </row>
                    <row>
                      <item>Card/focus</item>
                      <value>ring 2px #93C5FD</value>
                      <usage>키보드</usage>
                      <rule>카드가 버튼 역할일 때만</rule>
                    </row>
                    <row>
                      <item>Card/disabled</item>
                      <value>opacity 0.5</value>
                      <usage>비활성</usage>
                      <rule>클릭 불가</rule>
                    </row>
                    <row>
                      <item>Card/loading</item>
                      <value>skeleton 1200ms(가정)</value>
                      <usage>로딩</usage>
                      <rule>스켈레톤은 2초 이상 금지</rule>
                    </row>
                    <row>
                      <item>Card/error</item>
                      <value>border #DC2626</value>
                      <usage>오류</usage>
                      <rule>카드 상단에 에러 배지(선택)</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="5-5" title="Modal">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>Modal/scrim</item>
                      <value>#00000099</value>
                      <usage>전체</usage>
                      <rule>스크림 탭=닫기(파괴적 동작 제외)</rule>
                    </row>
                    <row>
                      <item>Modal/radius</item>
                      <value>20px</value>
                      <usage>iOS/Android</usage>
                      <rule>상단 라운드 유지</rule>
                    </row>
                    <row>
                      <item>Modal/padding</item>
                      <value>20px</value>
                      <usage>본문</usage>
                      <rule>제목-본문-CTA 3단</rule>
                    </row>
                    <row>
                      <item>Modal/width(web)</item>
                      <value>520px max</value>
                      <usage>Admin 웹</usage>
                      <rule>모바일은 full-width-32px</rule>
                    </row>
                    <row>
                      <item>Modal/default</item>
                      <value>duration 240ms</value>
                      <usage>열기</usage>
                      <rule>페이드+슬라이드(약)</rule>
                    </row>
                    <row>
                      <item>Modal/hover</item>
                      <value>close btn hover bg #F1F5F9</value>
                      <usage>Admin 웹</usage>
                      <rule>닫기 버튼에만 적용</rule>
                    </row>
                    <row>
                      <item>Modal/active</item>
                      <value>close btn active bg #E2E8F0</value>
                      <usage>pressed</usage>
                      <rule>동일</rule>
                    </row>
                    <row>
                      <item>Modal/focus</item>
                      <value>첫 포커스 요소로 이동</value>
                      <usage>키보드</usage>
                      <rule>포커스 트랩 필수(Admin)</rule>
                    </row>
                    <row>
                      <item>Modal/disabled</item>
                      <value>CTA disabled 스타일 적용</value>
                      <usage>처리 중</usage>
                      <rule>모달 닫기 가능 여부 정책 명시</rule>
                    </row>
                    <row>
                      <item>Modal/loading</item>
                      <value>CTA spinner 16px</value>
                      <usage>처리 중</usage>
                      <rule>중복 제출 방지</rule>
                    </row>
                    <row>
                      <item>Modal/error</item>
                      <value>인라인 에러 영역(12px)</value>
                      <usage>실패</usage>
                      <rule>에러는 CTA 위에 표시</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="5-6" title="Drawer (Bottom Sheet 기본)">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>Drawer/type</item>
                      <value>Bottom Sheet</value>
                      <usage>모바일</usage>
                      <rule>좌측 사이드 드로어는 Admin 웹에만</rule>
                    </row>
                    <row>
                      <item>Drawer/maxHeight</item>
                      <value>90vh</value>
                      <usage>모바일</usage>
                      <rule>상단 10%는 배경 노출</rule>
                    </row>
                    <row>
                      <item>Drawer/handle</item>
                      <value>36px×4px / #CBD5E1</value>
                      <usage>모바일</usage>
                      <rule>드래그 힌트</rule>
                    </row>
                    <row>
                      <item>Drawer/default</item>
                      <value>duration 240ms</value>
                      <usage>열기</usage>
                      <rule>아래→위 슬라이드</rule>
                    </row>
                    <row>
                      <item>Drawer/hover</item>
                      <value>handle bg #E2E8F0</value>
                      <usage>Admin 웹</usage>
                      <rule>포인터 환경</rule>
                    </row>
                    <row>
                      <item>Drawer/active</item>
                      <value>dragging</value>
                      <usage>모바일</usage>
                      <rule>드래그 중 backdrop 고정</rule>
                    </row>
                    <row>
                      <item>Drawer/focus</item>
                      <value>첫 요소 focus</value>
                      <usage>키보드</usage>
                      <rule>접근성</rule>
                    </row>
                    <row>
                      <item>Drawer/disabled</item>
                      <value>CTA disabled</value>
                      <usage>처리 중</usage>
                      <rule>제출 중 닫기 정책 통일</rule>
                    </row>
                    <row>
                      <item>Drawer/loading</item>
                      <value>spinner 16px</value>
                      <usage>처리 중</usage>
                      <rule>리스트 로딩은 스켈레톤</rule>
                    </row>
                    <row>
                      <item>Drawer/error</item>
                      <value>상단 에러 배너</value>
                      <usage>실패</usage>
                      <rule>1문장 + 재시도</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="5-7" title="Toast">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>Toast/position</item>
                      <value>bottom / 16px margin</value>
                      <usage>앱</usage>
                      <rule>하단 CTA와 겹치면 위로 이동</rule>
                    </row>
                    <row>
                      <item>Toast/radius</item>
                      <value>14px</value>
                      <usage>전체</usage>
                      <rule>카드와 동일</rule>
                    </row>
                    <row>
                      <item>Toast/minHeight</item>
                      <value>44px</value>
                      <usage>전체</usage>
                      <rule>터치 타겟</rule>
                    </row>
                    <row>
                      <item>Toast/duration</item>
                      <value>4000ms</value>
                      <usage>일반</usage>
                      <rule>오류는 6000ms(가정)</rule>
                    </row>
                    <row>
                      <item>Toast/default</item>
                      <value>bg #0F172A / text #FFFFFF</value>
                      <usage>정보</usage>
                      <rule>1줄 메시지</rule>
                    </row>
                    <row>
                      <item>Toast/hover</item>
                      <value>action btn hover</value>
                      <usage>Admin 웹</usage>
                      <rule>액션 버튼만</rule>
                    </row>
                    <row>
                      <item>Toast/active</item>
                      <value>pressed</value>
                      <usage>전체</usage>
                      <rule>색 변화만</rule>
                    </row>
                    <row>
                      <item>Toast/focus</item>
                      <value>action btn ring 2px #93C5FD</value>
                      <usage>키보드</usage>
                      <rule>Admin 웹</rule>
                    </row>
                    <row>
                      <item>Toast/disabled</item>
                      <value>action 비활성</value>
                      <usage>처리 중</usage>
                      <rule>연속 토스트 제한(최대 1개)</rule>
                    </row>
                    <row>
                      <item>Toast/loading</item>
                      <value>progress bar 2px(가정)</value>
                      <usage>업로드</usage>
                      <rule>진행 상태는 Toast 대신 전용 화면 권장</rule>
                    </row>
                    <row>
                      <item>Toast/error</item>
                      <value>bg #DC2626 / text #FFFFFF</value>
                      <usage>실패</usage>
                      <rule>“네트워크를 확인 후 다시 시도” 같이 해결 포함</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
            <section number="5-8" title="Table (Admin)">
              <tables>
                <table>
                  <columns>
                    <column key="item" label="항목" />
                    <column key="value" label="값(HEX·px·ms)" />
                    <column key="usage" label="사용처" />
                    <column key="rule" label="규칙" />
                  </columns>
                  <rows>
                    <row>
                      <item>Table/headerHeight</item>
                      <value>44px</value>
                      <usage>Admin 목록</usage>
                      <rule>헤더 고정(sticky)</rule>
                    </row>
                    <row>
                      <item>Table/rowHeight</item>
                      <value>52px</value>
                      <usage>Admin 목록</usage>
                      <rule>클릭 영역 확보</rule>
                    </row>
                    <row>
                      <item>Table/cellPadding</item>
                      <value>12px 16px</value>
                      <usage>Admin</usage>
                      <rule>정렬 일관</rule>
                    </row>
                    <row>
                      <item>Table/border</item>
                      <value>1px #E2E8F0</value>
                      <usage>Admin</usage>
                      <rule>세로선 최소화(가로선 위주)</rule>
                    </row>
                    <row>
                      <item>Table/default</item>
                      <value>bg #FFFFFF</value>
                      <usage>기본</usage>
                      <rule>1행 1의미(줄바꿈 최소)</rule>
                    </row>
                    <row>
                      <item>Table/hover</item>
                      <value>bg #F8FAFC</value>
                      <usage>포인터</usage>
                      <rule>hover는 행 전체</rule>
                    </row>
                    <row>
                      <item>Table/active</item>
                      <value>bg #EEF2FF(가정)</value>
                      <usage>선택</usage>
                      <rule>선택 행은 좌측 3px accent(가정)</rule>
                    </row>
                    <row>
                      <item>Table/focus</item>
                      <value>outline 2px #93C5FD</value>
                      <usage>키보드</usage>
                      <rule>행/셀 포커스 명확</rule>
                    </row>
                    <row>
                      <item>Table/disabled</item>
                      <value>opacity 0.6</value>
                      <usage>비활성 행</usage>
                      <rule>작업 불가 상태 표기</rule>
                    </row>
                    <row>
                      <item>Table/loading</item>
                      <value>skeleton rows 1200ms</value>
                      <usage>로딩</usage>
                      <rule>8행 기본 스켈레톤</rule>
                    </row>
                    <row>
                      <item>Table/error</item>
                      <value>inline error row / banner</value>
                      <usage>실패</usage>
                      <rule>목록 실패 시 재시도 버튼</rule>
                    </row>
                  </rows>
                </table>
              </tables>
            </section>
          </sections>
        </section>
        <section number="6" title="접근성(A11y) 체크리스트(구현/QA 공통)">
          <tables>
            <table>
              <columns>
                <column key="item" label="항목" />
                <column key="value" label="값(HEX·px·ms)" />
                <column key="usage" label="사용처" />
                <column key="rule" label="규칙" />
              </columns>
              <rows>
                <row>
                  <item>최소 터치 타겟</item>
                  <value>44×44px</value>
                  <usage>전체</usage>
                  <rule>아이콘 버튼도 터치 영역 확장</rule>
                </row>
                <row>
                  <item>텍스트 대비</item>
                  <value>4.5:1 이상</value>
                  <usage>라이트/다크</usage>
                  <rule>캡션/힌트 포함</rule>
                </row>
                <row>
                  <item>본문 폰트</item>
                  <value>16px 이상</value>
                  <usage>앱</usage>
                  <rule>사용자 글꼴 확대 대응(레이아웃 깨짐 방지)</rule>
                </row>
                <row>
                  <item>포커스 표시</item>
                  <value>2px ring(#93C5FD)</value>
                  <usage>Admin/키보드</usage>
                  <rule>포커스 제거 금지</rule>
                </row>
                <row>
                  <item>라벨/설명</item>
                  <value>label + helper</value>
                  <usage>Input/Textarea</usage>
                  <rule>placeholder로 라벨 대체 금지</rule>
                </row>
                <row>
                  <item>오류 안내</item>
                  <value>인라인 + 요약(선택)</value>
                  <usage>폼</usage>
                  <rule>“무엇/어떻게” 1문장, 색만으로 구분 금지</rule>
                </row>
                <row>
                  <item>동작 피드백</item>
                  <value>loading/disabled</value>
                  <usage>버튼</usage>
                  <rule>비동기 중 중복 클릭 방지</rule>
                </row>
                <row>
                  <item>모션 감소</item>
                  <value>reduced-motion</value>
                  <usage>전체</usage>
                  <rule>모션 최소화(페이드)</rule>
                </row>
                <row>
                  <item>스크린리더(가정)</item>
                  <value>접근성 라벨 필수</value>
                  <usage>촬영 컨트롤</usage>
                  <rule>닫기/플래시/촬영 버튼에 명확 라벨</rule>
                </row>
              </rows>
            </table>
          </tables>
        </section>
        <section number="7" title="UI QA 체크리스트(검증 시나리오)">
          <tables>
            <table>
              <columns>
                <column key="item" label="항목" />
                <column key="value" label="값(HEX·px·ms)" />
                <column key="usage" label="사용처" />
                <column key="rule" label="규칙" />
              </columns>
              <rows>
                <row>
                  <item>프레임 비율 유지</item>
                  <value>1.586:1</value>
                  <usage>촬영 화면</usage>
                  <rule>모든 해상도에서 프레임 왜곡/깨짐 없음</rule>
                </row>
                <row>
                  <item>조건 칩 동작</item>
                  <value>800ms 안정화</value>
                  <usage>촬영 화면</usage>
                  <rule>조건 OK→카운트다운, 조건 깨짐→즉시 취소</rule>
                </row>
                <row>
                  <item>빛반사 표시</item>
                  <value>mask #EF444433</value>
                  <usage>촬영 화면</usage>
                  <rule>반사 표시가 신분증 텍스트를 가리지 않게</rule>
                </row>
                <row>
                  <item>초점/흔들림 안내</item>
                  <value>1문장</value>
                  <usage>촬영 화면</usage>
                  <rule>“휴대폰을 고정하세요” 등 즉시 행동 가능 문구</rule>
                </row>
                <row>
                  <item>자동촬영 실패 대응</item>
                  <value>수동 촬영 가능</value>
                  <usage>촬영 화면</usage>
                  <rule>언제든 수동 촬영 버튼 동작</rule>
                </row>
                <row>
                  <item>리뷰 CTA</item>
                  <value>재촬영/사용하기</value>
                  <usage>리뷰 화면</usage>
                  <rule>2-CTA 우선순위 명확(Primary=사용하기)</rule>
                </row>
                <row>
                  <item>업로드 상태</item>
                  <value>진행률/실패 복구</value>
                  <usage>업로드</usage>
                  <rule>실패 시 재시도/오프라인 안내</rule>
                </row>
                <row>
                  <item>네트워크 변동</item>
                  <value>재시도 UX</value>
                  <usage>업로드</usage>
                  <rule>로딩 중 취소/백 정책 일관</rule>
                </row>
                <row>
                  <item>Admin 목록</item>
                  <value>200건 성능</value>
                  <usage>Admin</usage>
                  <rule>필터/검색/페이지네이션 정상</rule>
                </row>
                <row>
                  <item>다운로드</item>
                  <value>파일명 규칙(가정)</value>
                  <usage>Admin</usage>
                  <rule>다운로드 시 파일명=접수번호_일시</rule>
                </row>
                <row>
                  <item>접근성</item>
                  <value>터치/대비/포커스</value>
                  <usage>전체</usage>
                  <rule>A11y 체크리스트 전 항목 PASS</rule>
                </row>
              </rows>
            </table>
          </tables>
        </section>
        <section number="8" title="가정(Assumptions)">
          <tables>
            <table>
              <columns>
                <column key="item" label="항목" />
                <column key="value" label="값(HEX·px·ms)" />
                <column key="usage" label="사용처" />
                <column key="rule" label="규칙" />
              </columns>
              <rows>
                <row>
                  <item>단위 해석</item>
                  <value>px = dp/pt</value>
                  <usage>앱</usage>
                  <rule>디자인 px를 플랫폼 단위로 1:1 매핑(가정)</rule>
                </row>
                <row>
                  <item>테마</item>
                  <value>일반 화면 Light 기본</value>
                  <usage>앱</usage>
                  <rule>촬영 화면은 항상 Dark, 나머지는 Light(가정)</rule>
                </row>
                <row>
                  <item>자동촬영</item>
                  <value>기본 ON</value>
                  <usage>촬영 화면</usage>
                  <rule>설정에서 OFF 가능(가정)</rule>
                </row>
                <row>
                  <item>수평 허용치</item>
                  <value>±4°</value>
                  <usage>촬영 화면</usage>
                  <rule>초기값(가정), 현장 테스트로 조정</rule>
                </row>
                <row>
                  <item>스켈레톤</item>
                  <value>1200ms</value>
                  <usage>로딩</usage>
                  <rule>2초 이상 지속 시 스피너/문구 병행</rule>
                </row>
                <row>
                  <item>Admin 인증</item>
                  <value>계정 로그인</value>
                  <usage>Admin</usage>
                  <rule>SSO는 추후 확장(가정)</rule>
                </row>
                <row>
                  <item>로컬 저장</item>
                  <value>전송 후 즉시 삭제</value>
                  <usage>앱</usage>
                  <rule>개인정보 정책에 따라 확정 필요(가정)</rule>
                </row>
              </rows>
            </table>
          </tables>
        </section>
      </sections>
    </section>
  </sections>
</uiux_spec>
```
