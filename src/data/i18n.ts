export type LocaleCode = 'en' | 'jp';

export interface LocalizedStrings {
  nav: {
    overview: string;
    vault: string;
    chrono: string;
    studio: string;
    capsule: string;
  };
  sections: {
    overviewKicker: string;
    overviewTitle: string;
    overviewLead: string;
    vaultKicker: string;
    vaultTitle: string;
    vaultCopy: string;
    chronoKicker: string;
    chronoTitle: string;
    chronoCopy: string;
    studioKicker: string;
    studioTitle: string;
    studioCopy: string;
    capsuleKicker: string;
    capsuleTitle: string;
    capsuleCopy: string;
  };
  labels: {
    openArchive: string;
    plotRoute: string;
    quickJump: string;
    replay3d: string;
    pocketLoadout: string;
    dorayakiReserve: string;
    dailyFortune: string;
    pullAnother: string;
    inspectSpec: string;
    soundOn: string;
    muted: string;
  };
}

export const STRINGS: Record<LocaleCode, LocalizedStrings> = {
  en: {
    nav: {
      overview: 'Overview',
      vault: '4D Pocket Archive',
      chrono: 'Chrono Atlas',
      studio: 'Melody & Mood',
      capsule: 'Time Capsule',
    },
    sections: {
      overviewKicker: 'Stargazer Atelier · 2112',
      overviewTitle: 'Curated gadgets, timelines, and starlight notes under one roof.',
      overviewLead:
        'Explore HOSHIZORA 22 — a cosmic workshop pairing an interactive 3D entrance with a 3D gadget archive, Memory Bread study deck, star-chart planner, live multi-voice synth, and collectible postcards.',
      vaultKicker: '4D Pocket Archive',
      vaultTitle: 'Gadget Blueprints & 3D Loadout',
      vaultCopy:
        'Filter gadgets, compare two specs side by side, craft your own 22nd-century invention, or inspect each model in interactive 3D.',
      chronoKicker: 'Chrono Atlas',
      chronoTitle: 'Time Machine Route Planner',
      chronoCopy:
        'Switch between timeline stops and the orbital star-chart, preview coordinates, and log era warps across centuries.',
      studioKicker: 'Interactive Studio',
      studioTitle: 'Multi-Voice Music Box, Visualizer & Break Timer',
      studioCopy:
        'Compose 8- or 16-beat melodies across four synth voices with live spectrum visualization, shareable patterns, and a Dorayaki break timer.',
      capsuleKicker: 'Time Capsule',
      capsuleTitle: 'Traveler Postcards & Local Backup',
      capsuleCopy:
        'Write notes saved locally, export collectible PNG postcards with custom stamps, or back up your entire workshop save file.',
    },
    labels: {
      openArchive: 'Open 4D Pocket Archive',
      plotRoute: 'Plot Time Route',
      quickJump: 'Quick Jump',
      replay3d: '3D Intro',
      pocketLoadout: 'Pocket Loadout',
      dorayakiReserve: 'Dorayaki Reserve',
      dailyFortune: 'Daily Pocket Fortune',
      pullAnother: 'Pull Another',
      inspectSpec: 'Inspect Spec',
      soundOn: 'Sound On',
      muted: 'Muted',
    },
  },
  jp: {
    nav: {
      overview: 'ホーム概要',
      vault: '四次元ポケット資料館',
      chrono: 'タイムマシン航路図',
      studio: '星音スタジオ＆どら焼き',
      capsule: 'タイムカプセル郵便',
    },
    sections: {
      overviewKicker: '星空アトリエ · 2112年',
      overviewTitle: 'ひみつ道具、時空航路、星明かりの記録をひとつに。',
      overviewLead:
        'HOSHIZORA 22へようこそ。3D宇宙オープニング、3Dひみつ道具図鑑、暗記パン学習カード、星図タイムマシン、Web Audioシンセを備えたフロントエンド工房です。',
      vaultKicker: '四次元ポケット資料館',
      vaultTitle: 'ひみつ道具ブループリント＆3D図鑑',
      vaultCopy:
        '道具の絞り込みやスペック比較、オリジナル道具の作成、3Dターンテーブルでの回転観察が楽しめます。',
      chronoKicker: 'クロノ・アトラス',
      chronoTitle: 'タイムマシン航路プランナー',
      chronoCopy:
        '年表ビューと軌道星図を切り替え、時空座標を確認してワープ飛行ログを記録できます。',
      studioKicker: '音と休憩スタジオ',
      studioTitle: '星空オルゴール・スペクトラム・休憩タイマー',
      studioCopy:
        '4種類の音色と8/16ステップでメロディを作曲し、どら焼き休憩タイマーで一息つきましょう。',
      capsuleKicker: 'タイムカプセル',
      capsuleTitle: '旅人の絵葉書＆ローカルバックアップ',
      capsuleCopy:
        'ブラウザ保存の絵葉書を作成し、PNG画像として保存したり、工房データ全体をJSON出力できます。',
    },
    labels: {
      openArchive: 'ポケット資料館へ',
      plotRoute: '航路を開く',
      quickJump: 'クイック移動',
      replay3d: '3Dイントロ',
      pocketLoadout: 'ポケット装備',
      dorayakiReserve: 'どら焼き在庫',
      dailyFortune: '今日のひみつ道具',
      pullAnother: 'もう一つ引く',
      inspectSpec: '3D設計図を見る',
      soundOn: 'サウンドON',
      muted: 'ミュート中',
    },
  },
};
