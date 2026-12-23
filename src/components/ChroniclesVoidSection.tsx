import React, { useState } from 'react';
import { VoidWhisper, validateWhisper, normalizeSearchString } from '../utils/realmLogic';
import { VictorianCorner, VictorianDivider, WaxSealIcon } from './VictorianOrnaments';
import { BookOpen, Feather, Flame, Send, Sparkles, MessageSquare, Filter } from 'lucide-react';

interface ChroniclesVoidSectionProps {
  whispers: VoidWhisper[];
  onAddWhisper: (whisper: VoidWhisper) => void;
  onResonate: (whisperId: string) => void;
  resonatedIds: string[];
}

export const ChroniclesVoidSection: React.FC<ChroniclesVoidSectionProps> = ({
  whispers,
  onAddWhisper,
  onResonate,
  resonatedIds,
}) => {
  const [selectedUniverse, setSelectedUniverse] = useState('Hư Vô Địa Vực');
  const [authorName, setAuthorName] = useState('');
  const [messageText, setMessageText] = useState('');
  const [filterUniverse, setFilterUniverse] = useState<string>('all');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const universeOptions = [
    'Hư Vô Địa Vực (Chung)',
    '𝐓𝐇𝐄 𝐆𝐔𝐓𝐇𝐄𝐑𝐅𝐎𝐑𝐃 𝐈𝐍𝐇𝐄𝐑𝐈𝐓𝐀𝐍𝐂𝐄',
    '𝐓𝐖𝐈𝐒𝐓𝐄𝐃 𝐖𝐎𝐍𝐃𝐄𝐑𝐋𝐀𝐍𝐃 𝐎𝐏𝐄𝐍 𝐖𝐎𝐑𝐋𝐃',
    '𝐌𝐎𝐃𝐄𝐋𝐈𝐍𝐆 𝐈𝐍𝐃𝐔𝐒𝐓𝐑𝐘 𝐎𝐖',
    '𝐇𝐎𝐋𝐋𝐘𝐖𝐎𝐎𝐃 𝐃𝐑𝐄𝐀𝐌 𝐎𝐖',
    '𝚁𝚎𝚊𝚕𝚖 𝙾𝚏 𝚅𝚒𝚌𝚌𝚘',
    '𝐋𝐎𝐋𝐈𝐑𝐎𝐂𝐊 𝐎𝐖 (𝐒𝐄𝐀𝐒𝐎𝐍 𝟏 + 𝟐)',
    '𝐎𝐡 𝐒𝐚𝐲 𝐈𝐭 𝐃𝐢𝐭𝐭𝐨 - Đồng Ý Với Mình Nhé',
    '"My beloved..." (Góc Vườn Trà Của Lyn)',
    'DESCENDANTS OW (Góc Vườn Trà Của Lyn)',
    "L'estate Italiana, You And I (Góc Vườn Trà Của Lyn)",
  ];

  const handleSubmitWhisper = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateWhisper(messageText, selectedUniverse, authorName);
    if (!result.valid || !result.whisper) {
      setFeedback({ type: 'error', msg: result.error || 'Vui lòng kiểm tra lại nội dung.' });
      return;
    }

    onAddWhisper(result.whisper);
    setMessageText('');
    setFeedback({
      type: 'success',
      msg: 'Tâm tư của bạn đã hòa tan vào cõi Hư Vô. Địa Vực đã lắng nghe.',
    });
    setTimeout(() => setFeedback(null), 5000);
  };

  const filteredWhispers =
    filterUniverse === 'all'
      ? whispers
      : whispers.filter((w) =>
          normalizeSearchString(w.universe).includes(normalizeSearchString(filterUniverse))
        );

  return (
    <section id="chronicles-section" className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Editorial Header: VỀ ĐỊA VỰC */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 text-xs uppercase tracking-widest text-[#C1A0AC] border-b border-[#C1A0AC]/30 mb-3">
          <BookOpen size={14} />
          <span>Biên Niên Sử & Triết Lý Khởi Thủy</span>
        </div>
        <h2 className="font-playfair text-3xl sm:text-5xl font-bold text-[#F0D9E4] tracking-tight mb-4">
          VỀ ĐỊA VỰC
        </h2>
        <p className="font-script text-2xl sm:text-3xl text-[#F0D9E4]/90 tracking-wide">
          “Rời bỏ thực tại, tiến vào Địa Vực”
        </p>
        <VictorianDivider className="w-48 max-w-full my-6" />
      </div>

      {/* Philosophical Chronicle Text: Giao Điểm Giữa Thực Tại và Đa Vũ Trụ */}
      <div className="max-w-4xl mx-auto mb-20 bg-[#16131F]/80 border border-[#C1A0AC]/30 rounded-2xl p-6 sm:p-12 relative shadow-2xl backdrop-blur-sm">
        <VictorianCorner position="top-left" className="absolute top-2 left-2 text-[#C1A0AC] opacity-60" />
        <VictorianCorner position="top-right" className="absolute top-2 right-2 text-[#C1A0AC] opacity-60" />
        <VictorianCorner position="bottom-left" className="absolute bottom-2 left-2 text-[#C1A0AC] opacity-60" />
        <VictorianCorner position="bottom-right" className="absolute bottom-2 right-2 text-[#C1A0AC] opacity-60" />

        <div className="prose prose-invert max-w-none text-[#D1C5CC] font-lora text-sm sm:text-base leading-relaxed space-y-6 text-justify">
          <p className="first-letter:text-5xl first-letter:font-playfair first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:text-[#F0D9E4] first-letter:leading-none">
            Địa Vực (Realm of Vicco) không đơn thuần là một trạm dừng chân, mà là điểm giao cắt siêu hình nằm giữa những nếp gấp của thực tại ban đầu và muôn vàn chiều không gian song song. Nơi đây, thời gian không chảy theo một đường thẳng tắp mà uốn lượn như khói nến tàn trong một giáo đường bỏ hoang.
          </p>

          <p>
            Tại ranh giới này, mỗi lữ khách bước vào đều rũ bỏ thân xác trần tục để khoác lên mình một danh xưng mới. Bạn có thể là người thừa kế cô độc lắng nghe tiếng cào cấu nơi hầm rượu Gutheford phủ tuyết, là một sinh viên lạc lối đối diện bóng ma Overblot tại học viện Night Ravens, hay là kẻ sải bước kiêu hãnh dưới cơn mưa ánh đèn flash của sàn runway Milan. Mỗi câu chuyện không phải là sự giả lập vô nghĩa, mà là một mảnh linh hồn được thêu dệt từ mực cổ và cảm xúc chân thật nhất.
          </p>

          <p className="italic text-[#C1A0AC] font-serif border-y border-[#C1A0AC]/20 py-4 my-6 text-center">
            “Kẻ tìm kiếm chìa khóa không bao giờ muốn trở về một thực tại đơn độc. Khi bạn mở cánh cổng, vũ trụ đó cũng bắt đầu nhìn thấu vào tâm can bạn.”
          </p>
        </div>
      </div>

      {/* Feature Section: ĐỊA VỰC LUÔN LẮNG NGHE (Void of Whispers) */}
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C1A0AC] font-serif mb-2">
            <Sparkles size={14} />
            <span>Không Gian Hư Vô Đồng Điệu</span>
          </div>
          <h3 className="font-playfair text-2xl sm:text-4xl font-bold text-[#F0D9E4]">
            ĐỊA VỰC LUÔN LẮNG NGHE
          </h3>
          <p className="font-lora text-xs sm:text-sm text-[#9A8B91] italic max-w-xl mx-auto mt-2">
            Nơi lữ khách có thể lưu lại những mẩu tin nhắn, cảm xúc ẩn danh vào không gian hư vô về những vũ trụ mà bạn đã từng trải nghiệm.
          </p>
        </div>

        {/* Whisper Composer Form with Victorian Parchment Aesthetic */}
        <div className="bg-[#16131F]/90 border border-[#C1A0AC]/40 rounded-xl p-6 sm:p-8 shadow-xl relative mb-12">
          <div className="flex items-center gap-2 mb-4 text-[#F0D9E4] font-serif text-base font-semibold border-b border-[#9A8B91]/20 pb-3">
            <Feather size={18} className="text-[#C1A0AC]" />
            <span>Khắc Ghi Tâm Tư Vào Cõi Hư Vô</span>
          </div>

          <form onSubmit={handleSubmitWhisper} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Universe Selector */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#9A8B91] font-serif mb-1.5">
                  Vũ Trụ Bạn Đã Trải Nghiệm
                </label>
                <select
                  value={selectedUniverse}
                  onChange={(e) => setSelectedUniverse(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#16131F] border border-[#9A8B91]/35 text-xs text-[#F0D9E4] font-lora focus:outline-none focus:border-[#C1A0AC]"
                >
                  {universeOptions.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#16131F] text-[#F0D9E4]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Anonymous Pen Name */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#9A8B91] font-serif mb-1.5">
                  Hóa Danh Ẩn Danh (Bút Danh)
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ví dụ: Người sống sót qua đêm thứ 7..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#16131F] border border-[#9A8B91]/35 text-xs text-[#F0D9E4] placeholder-[#9A8B91]/60 font-lora focus:outline-none focus:border-[#C1A0AC]"
                />
              </div>
            </div>

            {/* Message Body */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#9A8B91] font-serif mb-1.5">
                Mẩu Tâm Tư, Ký Ức Hoặc Trải Nghiệm (Không Gian Hư Vô)
              </label>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={4}
                placeholder="Gửi lại vài dòng cảm xúc về nhân vật, cốt truyện, hay nỗi cô đơn giữa các thế giới..."
                className="w-full p-3.5 rounded-lg bg-[#16131F] border border-[#9A8B91]/35 text-xs sm:text-sm text-[#F0D9E4] placeholder-[#9A8B91]/60 font-lora leading-relaxed focus:outline-none focus:border-[#C1A0AC]"
              />
            </div>

            {/* Status Feedback */}
            {feedback && (
              <div
                className={`p-3 rounded-lg text-xs font-serif ${
                  feedback.type === 'success'
                    ? 'bg-[#C1A0AC]/20 text-[#F0D9E4] border border-[#C1A0AC]'
                    : 'bg-red-950/40 text-red-300 border border-red-800'
                }`}
              >
                {feedback.msg}
              </div>
            )}

            {/* Submit Action */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-[#9A8B91] font-serif italic">
                * Tin nhắn sẽ tồn tại vĩnh cửu trong không gian chung của mọi lữ khách.
              </span>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#C1A0AC] hover:bg-[#F0D9E4] text-[#16131F] font-serif font-semibold text-xs tracking-wider uppercase transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Send size={13} />
                <span>Thả Vào Hư Vô</span>
              </button>
            </div>
          </form>
        </div>

        {/* Filter Whispers by Universe */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#9A8B91]/20">
          <div className="flex items-center gap-2 text-xs font-serif text-[#F0D9E4]">
            <MessageSquare size={15} className="text-[#C1A0AC]" />
            <span>Tiếng Vọng Hư Vô ({filteredWhispers.length} mẩu tâm tư)</span>
          </div>

          <div className="flex items-center gap-2">
            <Filter size={13} className="text-[#9A8B91]" />
            <select
              value={filterUniverse}
              onChange={(e) => setFilterUniverse(e.target.value)}
              className="px-2.5 py-1 rounded bg-[#16131F] border border-[#9A8B91]/30 text-xs text-[#D1C5CC] font-serif focus:outline-none focus:border-[#C1A0AC]"
            >
              <option value="all">Tất cả vũ trụ</option>
              <option value="GUTHERFORD">Di Chúc Ngài Hầu Tước</option>
              <option value="TWISTED">Twisted Wonderland</option>
              <option value="MODELING">OW Người Mẫu</option>
              <option value="HOLLYWOOD">OW Giấc Mơ Hollywood</option>
              <option value="VICCO">Realm Of Vicco</option>
              <option value="LOLIROCK">LoliRock OW</option>
              <option value="DITTO">Oh Say It Ditto</option>
              <option value="My beloved">"My beloved..."</option>
              <option value="DESCENDANTS">DESCENDANTS OW</option>
              <option value="Italiana">L'estate Italiana, You And I</option>
              <option value="Hư Vô">Hư Vô Địa Vực</option>
            </select>
          </div>
        </div>

        {/* Anonymous Whispers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredWhispers.map((whisper) => {
            const hasResonated = resonatedIds.includes(whisper.id);

            return (
              <div
                key={whisper.id}
                className="relative p-6 rounded-xl bg-[#16131F]/90 border border-[#9A8B91]/30 hover:border-[#C1A0AC]/70 transition-all duration-300 shadow-lg flex flex-col justify-between"
              >
                {/* Victorian corner accent */}
                <VictorianCorner position="top-left" className="absolute top-1 left-1 opacity-30 text-[#C1A0AC]" />
                <VictorianCorner position="bottom-right" className="absolute bottom-1 right-1 opacity-30 text-[#C1A0AC]" />

                <div>
                  {/* Top metadata */}
                  <div className="flex items-center justify-between text-xs text-[#9A8B91] font-serif mb-3">
                    <span className="text-[#C1A0AC] truncate max-w-[200px]">
                      ✦ {whisper.universe}
                    </span>
                    <span className="text-[11px] font-mono opacity-80">{whisper.timestamp}</span>
                  </div>

                  {/* Message body */}
                  <p className="font-lora text-xs sm:text-sm text-[#D1C5CC] leading-relaxed italic mb-4">
                    “{whisper.text}”
                  </p>
                </div>

                {/* Card Footer: Author signature & Resonate candle */}
                <div className="pt-3 border-t border-[#9A8B91]/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <WaxSealIcon size={16} color={whisper.sealColor || '#C1A0AC'} />
                    <span className="font-serif text-xs text-[#F0D9E4]">
                      {whisper.author}
                    </span>
                  </div>

                  {/* Resonate / Candle button */}
                  <button
                    onClick={() => onResonate(whisper.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer ${
                      hasResonated
                        ? 'bg-[#C1A0AC]/25 text-[#F0D9E4] border border-[#C1A0AC]'
                        : 'text-[#9A8B91] hover:text-[#F0D9E4] hover:bg-[#16131F]'
                    }`}
                    title="Thắp nến đồng cảm với tâm tư này"
                    aria-label={`Đồng cảm (Hiện tại: ${whisper.resonances})`}
                  >
                    <Flame
                      size={14}
                      className={hasResonated ? 'text-[#F0D9E4] candle-flicker fill-[#F0D9E4]' : 'text-[#9A8B91]'}
                    />
                    <span className="font-mono text-[11px] tabular-nums">
                      {whisper.resonances}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
