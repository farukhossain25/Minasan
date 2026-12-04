import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useSpeech } from '../context/SpeechContext';
import { NeuCard, SectionTitle } from '../components/ui';
import { cn } from '../lib/utils';

const H = [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o'],['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko'],['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so'],['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to'],['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no'],['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho'],['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo'],['や','ya'],['ゆ','yu'],['よ','yo'],['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro'],['わ','wa'],['を','wo'],['ん','n'],['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go'],['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo'],['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do'],['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo'],['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']];
const K = [['ア','a'],['イ','i'],['ウ','u'],['エ','e'],['オ','o'],['カ','ka'],['キ','ki'],['ク','ku'],['ケ','ke'],['コ','ko'],['サ','sa'],['シ','shi'],['ス','su'],['セ','se'],['ソ','so'],['タ','ta'],['チ','chi'],['ツ','tsu'],['テ','te'],['ト','to'],['ナ','na'],['ニ','ni'],['ヌ','nu'],['ネ','ne'],['ノ','no'],['ハ','ha'],['ヒ','hi'],['フ','fu'],['ヘ','he'],['ホ','ho'],['マ','ma'],['ミ','mi'],['ム','mu'],['メ','me'],['モ','mo'],['ヤ','ya'],['ユ','yu'],['ヨ','yo'],['ラ','ra'],['リ','ri'],['ル','ru'],['レ','re'],['ロ','ro'],['ワ','wa'],['ヲ','wo'],['ン','n'],['ガ','ga'],['ギ','gi'],['グ','gu'],['ゲ','ge'],['ゴ','go'],['ザ','za'],['ジ','ji'],['ズ','zu'],['ゼ','ze'],['ゾ','zo'],['ダ','da'],['ヂ','ji'],['ヅ','zu'],['デ','de'],['ド','do'],['バ','ba'],['ビ','bi'],['ブ','bu'],['ベ','be'],['ボ','bo'],['パ','pa'],['ピ','pi'],['プ','pu'],['ペ','pe'],['ポ','po']];

export default function Kana() {
  const [mode, setMode] = useState('h');
  const { speak } = useSpeech();
  const list = mode === 'h' ? H : K;
  return (
    <div className="space-y-5">
      <SectionTitle
        jp="かな"
        bn="কানা চার্ট ・ ひらがな / カタカナ"
        sub={`অক্ষরে চাপ দাও, উচ্চারণ শোনো ・ ${mode === 'h' ? 'ひらがな' : 'カタカナ'}`}
        action={(
          <div className="neu-inset flex rounded-2xl p-1">
            <button onClick={() => setMode('h')} className={cn('rounded-xl px-4 py-2 text-sm font-extrabold jp', mode === 'h' ? 'neu-btn text-accent' : 'subtext')}>ひらがな</button>
            <button onClick={() => setMode('k')} className={cn('rounded-xl px-4 py-2 text-sm font-extrabold jp', mode === 'k' ? 'neu-btn text-accent' : 'subtext')}>カタカナ</button>
          </div>
        )}
      />
      <NeuCard>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
          {list.map(([kana, romaji]) => (
            <button key={kana} onClick={() => speak(kana)} className="neu-btn flex flex-col items-center gap-1 px-2 py-3">
              <span className="jp text-2xl font-extrabold">{kana}</span>
              <span className="subtext text-[11px] font-bold">{romaji}</span>
              <Volume2 size={12} className="text-accent" />
            </button>
          ))}
        </div>
      </NeuCard>
    </div>
  );
}
