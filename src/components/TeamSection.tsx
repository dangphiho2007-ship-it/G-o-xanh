import { useEffect, useState, type FormEvent } from 'react';
import { GraduationCap, Pencil, RotateCcw, Save, Users, X } from 'lucide-react';
import { useLanguage, type Language } from '../context/LanguageContext';
import { Reveal } from './Reveal';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  note: string;
}

interface TeamData {
  mentor: TeamMember;
  members: TeamMember[];
}

const TEAM_STORAGE_KEY = 'gaoxanh_team_data_v1';

const DEFAULT_TEAM_DATA: TeamData = {
  mentor: {
    id: 'mentor',
    name: '',
    role: '',
    note: '',
  },
  members: [
    { id: 'm1', name: '', role: '', note: '' },
    { id: 'm2', name: '', role: '', note: '' },
    { id: 'm3', name: '', role: '', note: '' },
    { id: 'm4', name: '', role: '', note: '' },
  ],
};

const TEAM_COPY: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    editBtn: string;
    saveBtn: string;
    cancelBtn: string;
    resetBtn: string;
    mentorBadge: string;
    mentorFallbackName: string;
    mentorFallbackRole: string;
    mentorFallbackNote: string;
    membersHeading: string;
    memberDefaults: Array<{ name: string; role: string; note: string }>;
    nameLabel: string;
    roleLabel: string;
    noteLabel: string;
    editorTitle: string;
    editorHint: string;
  }
> = {
  vi: {
    eyebrow: 'Con người phía sau Gáo Xanh',
    title: 'Đội Ngũ & Giáo Viên Hướng Dẫn',
    subtitle:
      'Dự án khởi nguồn từ tinh thần “Dám nghĩ dám làm” — kết hợp sự hướng dẫn tận tâm từ giảng viên cùng nhiệt huyết sáng tạo của nhóm thực hiện.',
    editBtn: 'Cập nhật tên',
    saveBtn: 'Lưu thay đổi',
    cancelBtn: 'Hủy',
    resetBtn: 'Đặt lại mặc định',
    mentorBadge: 'Giáo viên hướng dẫn',
    mentorFallbackName: 'Thầy / Cô hướng dẫn dự án',
    mentorFallbackRole: 'Giảng viên cố vấn · Định hướng chuyên môn',
    mentorFallbackNote: 'Đồng hành định hướng ý tưởng, quy trình sản xuất xanh và hoàn thiện mô hình kinh doanh cho dự án Gáo Xanh.',
    membersHeading: 'Thành viên thực hiện',
    memberDefaults: [
      {
        name: 'Thành viên 01',
        role: 'Trưởng nhóm & Ý tưởng',
        note: 'Điều phối tiến độ, xây dựng định hướng thương hiệu và trải nghiệm khách hàng.',
      },
      {
        name: 'Thành viên 02',
        role: 'Sản xuất & Hoàn thiện thủ công',
        note: 'Phụ trách tuyển chọn gáo dừa, chà nhám, dưỡng dầu và khắc laser.',
      },
      {
        name: 'Thành viên 03',
        role: 'Thiết kế & Phát triển website',
        note: 'Thiết kế giao diện, xưởng tự thiết kế 2D/3D và tối ưu trải nghiệm đa ngôn ngữ.',
      },
      {
        name: 'Thành viên 04',
        role: 'Truyền thông & Kinh doanh',
        note: 'Chăm sóc khách hàng, nội dung mạng xã hội và đóng gói giao hàng xanh.',
      },
    ],
    nameLabel: 'Họ tên',
    roleLabel: 'Vai trò / Chức danh',
    noteLabel: 'Mô tả ngắn',
    editorTitle: 'Cập nhật Giáo viên hướng dẫn & Đội ngũ',
    editorHint: 'Thông tin được lưu trực tiếp trên trình duyệt của bạn. Bạn cũng có thể gửi tên thật qua khung chat để cập nhật cố định trên web.',
  },
  en: {
    eyebrow: 'People Behind Gáo Xanh',
    title: 'Our Team & Faculty Mentor',
    subtitle:
      'Born from the spirit “Dare to Think, Dare to Do” — uniting dedicated faculty mentorship with a passionate student project team.',
    editBtn: 'Edit names',
    saveBtn: 'Save changes',
    cancelBtn: 'Cancel',
    resetBtn: 'Reset defaults',
    mentorBadge: 'Faculty Mentor',
    mentorFallbackName: 'Project Mentor / Instructor',
    mentorFallbackRole: 'Academic Advisor · Project Guidance',
    mentorFallbackNote: 'Guides product vision, sustainable crafting process, and business development for Gáo Xanh.',
    membersHeading: 'Project Team',
    memberDefaults: [
      {
        name: 'Member 01',
        role: 'Team Lead & Strategy',
        note: 'Coordinates milestones, brand direction, and customer experience.',
      },
      {
        name: 'Member 02',
        role: 'Crafting & Production',
        note: 'Leads shell selection, sanding, coconut oil finishing, and laser engraving.',
      },
      {
        name: 'Member 03',
        role: 'Design & Web Development',
        note: 'Builds the storefront, interactive 2D/3D bowl studio, and multilingual experience.',
      },
      {
        name: 'Member 04',
        role: 'Marketing & Operations',
        note: 'Manages customer care, social storytelling, and plastic-free packaging.',
      },
    ],
    nameLabel: 'Full name',
    roleLabel: 'Role / Title',
    noteLabel: 'Short note',
    editorTitle: 'Edit Mentor & Team Details',
    editorHint: 'Changes save locally in your browser. You can also send real names in chat to make them permanent on the site.',
  },
  ru: {
    eyebrow: 'Люди за проектом Gáo Xanh',
    title: 'Команда и научный руководитель',
    subtitle:
      'Проект рождён из девиза «Смело мыслить — смело действовать» и объединяет поддержку преподавателя и энергию студенческой команды.',
    editBtn: 'Изменить имена',
    saveBtn: 'Сохранить',
    cancelBtn: 'Отмена',
    resetBtn: 'Сбросить',
    mentorBadge: 'Научный руководитель',
    mentorFallbackName: 'Преподаватель-наставник проекта',
    mentorFallbackRole: 'Академический куратор · Наставничество',
    mentorFallbackNote: 'Помогает с развитием концепции, экологичного производства и бизнес-модели Gáo Xanh.',
    membersHeading: 'Участники команды',
    memberDefaults: [
      {
        name: 'Участник 01',
        role: 'Руководитель проекта',
        note: 'Координирует работу команды, развитие бренда и клиентский опыт.',
      },
      {
        name: 'Участник 02',
        role: 'Производство и ручная работа',
        note: 'Отбор скорлупы, шлифовка, обработка кокосовым маслом и гравировка.',
      },
      {
        name: 'Участник 03',
        role: 'Дизайн и веб-разработка',
        note: 'Создание сайта, 2D/3D-конструктора чаш и мультиязычной версии.',
      },
      {
        name: 'Участник 04',
        role: 'Маркетинг и операции',
        note: 'Общение с клиентами, контент и экологичная упаковка заказов.',
      },
    ],
    nameLabel: 'Имя и фамилия',
    roleLabel: 'Роль / Должность',
    noteLabel: 'Краткое описание',
    editorTitle: 'Редактировать наставника и команду',
    editorHint: 'Изменения сохраняются в браузере. Пришлите реальные имена в чат, чтобы закрепить их на сайте.',
  },
  zh: {
    eyebrow: 'Gáo Xanh 背后的团队',
    title: '项目团队与指导老师',
    subtitle:
      '秉承“敢想敢做”的精神，在指导老师的悉心带领下，由富有创意的成员共同完成。',
    editBtn: '编辑姓名',
    saveBtn: '保存修改',
    cancelBtn: '取消',
    resetBtn: '恢复默认',
    mentorBadge: '指导老师',
    mentorFallbackName: '项目指导老师',
    mentorFallbackRole: '指导教师 · 专业方向顾问',
    mentorFallbackNote: '全程指导 Gáo Xanh 的环保工艺理念、产品策划与商业模式完善。',
    membersHeading: '团队成员',
    memberDefaults: [
      {
        name: '成员 01',
        role: '组长与项目策划',
        note: '统筹项目进度、品牌定位与用户体验规划。',
      },
      {
        name: '成员 02',
        role: '手工制作与品控',
        note: '负责椰壳筛选、手工打磨、椰子油养护与激光雕刻。',
      },
      {
        name: '成员 03',
        role: '设计与网站开发',
        note: '搭建网站界面、2D/3D 定制工坊及多语言体验。',
      },
      {
        name: '成员 04',
        role: '宣传与运营',
        note: '负责客户咨询、社交内容传播与环保无塑包装。',
      },
    ],
    nameLabel: '姓名',
    roleLabel: '角色 / 职称',
    noteLabel: '简介',
    editorTitle: '编辑指导老师与团队信息',
    editorHint: '修改会保存在本地浏览器中；也可在聊天中发送真实姓名以永久写入网站。',
  },
};

function loadTeamData(): TeamData {
  try {
    const raw = window.localStorage.getItem(TEAM_STORAGE_KEY);
    if (!raw) return DEFAULT_TEAM_DATA;
    const parsed = JSON.parse(raw) as TeamData;
    if (parsed && parsed.mentor && Array.isArray(parsed.members)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TEAM_DATA;
}

function getInitials(name: string, fallback: string): string {
  const cleaned = name.trim();
  if (!cleaned) return fallback;
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function TeamSection() {
  const { lang } = useLanguage();
  const copy = TEAM_COPY[lang];

  const [team, setTeam] = useState<TeamData>(() =>
    typeof window === 'undefined' ? DEFAULT_TEAM_DATA : loadTeamData()
  );
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<TeamData>(team);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(team));
    } catch {
      // ignore storage errors
    }
  }, [team]);

  const openEditor = () => {
    setDraft(team);
    setEditing(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setTeam(draft);
    setEditing(false);
  };

  const handleReset = () => {
    setDraft(DEFAULT_TEAM_DATA);
    setTeam(DEFAULT_TEAM_DATA);
    setEditing(false);
  };

  const mentorName = team.mentor.name.trim() || copy.mentorFallbackName;
  const mentorRole = team.mentor.role.trim() || copy.mentorFallbackRole;
  const mentorNote = team.mentor.note.trim() || copy.mentorFallbackNote;

  return (
    <section
      id="team"
      className="py-20 md:py-24 px-4 sm:px-6 lg:px-10 bg-[#F2EBE1] dark:bg-[#1B1510] border-t border-[#E6D7C3] dark:border-[#3A2D23] transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] dark:text-[#9FC29D] mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-[1.06] tracking-tight">
              {copy.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
              {copy.subtitle}
            </p>
          </Reveal>

          <button
            type="button"
            onClick={openEditor}
            className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#F9F5F0] dark:bg-[#231B15] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5 text-[#5C735B] dark:text-[#9FC29D]" />
            {copy.editBtn}
          </button>
        </div>

        {/* Featured Mentor Card */}
        <Reveal className="mb-10">
          <article className="rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6 shadow-sm">
            <div className="w-20 h-20 rounded-2xl bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] flex items-center justify-center shrink-0 ring-4 ring-[#E6D7C3]/70 dark:ring-[#3E3026]">
              {team.mentor.name.trim() ? (
                <span className="font-serif-display text-2xl font-semibold">
                  {getInitials(team.mentor.name, 'GV')}
                </span>
              ) : (
                <GraduationCap className="w-9 h-9" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C735B] dark:text-[#9FC29D] mb-1.5">
                <GraduationCap className="w-3.5 h-3.5" />
                {copy.mentorBadge}
              </div>
              <h3 className="text-2xl sm:text-3xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-tight">
                {mentorName}
              </h3>
              <p className="text-sm font-medium text-[#6E5544] dark:text-[#E6D7C3] mt-0.5">
                {mentorRole}
              </p>
              <p className="mt-2.5 text-sm text-[#705A4A] dark:text-[#BCA68E] leading-relaxed max-w-3xl">
                {mentorNote}
              </p>
            </div>
          </article>
        </Reveal>

        {/* Project Team Grid */}
        <div>
          <div className="flex items-center gap-2 mb-5">
            <Users className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E5544] dark:text-[#D1BFA9]">
              {copy.membersHeading}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {team.members.map((member, idx) => {
              const fallback = copy.memberDefaults[idx] || copy.memberDefaults[0];
              const displayName = member.name.trim() || fallback.name;
              const displayRole = member.role.trim() || fallback.role;
              const displayNote = member.note.trim() || fallback.note;
              const badgeText = getInitials(member.name, `0${idx + 1}`);

              return (
                <Reveal key={member.id} delayMs={idx * 70} className="h-full">
                  <article className="h-full flex flex-col rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#4A3222]/10 dark:hover:shadow-black/30">
                    <div className="w-14 h-14 rounded-full bg-[#5C735B]/15 dark:bg-[#5C735B]/25 border border-[#5C735B]/30 dark:border-[#8AB089]/35 text-[#4A3222] dark:text-[#F9F5F0] flex items-center justify-center mb-4">
                      <span className="font-serif-display text-xl font-semibold tabular-nums">
                        {badgeText}
                      </span>
                    </div>
                    <h4 className="text-xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-snug">
                      {displayName}
                    </h4>
                    <p className="text-xs font-semibold text-[#5C735B] dark:text-[#9FC29D] mt-1">
                      {displayRole}
                    </p>
                    <p className="mt-3 text-xs sm:text-[13px] text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                      {displayNote}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inline Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.editorTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6D7C3] dark:border-[#3E3026]">
              <div>
                <h3 className="text-xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                  {copy.editorTitle}
                </h3>
                <p className="text-xs text-[#705A4A] dark:text-[#BCA68E] mt-0.5">
                  {copy.editorHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="p-2 rounded-lg text-[#6E5544] dark:text-[#CBB69D] hover:bg-[#E6D7C3]/60 dark:hover:bg-[#33271F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Mentor inputs */}
              <div className="rounded-xl bg-[#F2EBE1] dark:bg-[#18120E] border border-[#E6D7C3] dark:border-[#3E3026] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C735B] dark:text-[#9FC29D]">
                  {copy.mentorBadge}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={`${copy.nameLabel} (${copy.mentorFallbackName})`}
                    value={draft.mentor.name}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, mentor: { ...d.mentor, name: e.target.value } }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder={`${copy.roleLabel} (${copy.mentorFallbackRole})`}
                    value={draft.mentor.role}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, mentor: { ...d.mentor, role: e.target.value } }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder={copy.noteLabel}
                  value={draft.mentor.note}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, mentor: { ...d.mentor, note: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                />
              </div>

              {/* Member inputs */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6E5544] dark:text-[#D1BFA9]">
                  {copy.membersHeading}
                </p>
                {draft.members.map((m, idx) => {
                  const fb = copy.memberDefaults[idx] || copy.memberDefaults[0];
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl bg-[#F2EBE1]/70 dark:bg-[#18120E] border border-[#E6D7C3] dark:border-[#3E3026] p-3.5 space-y-2.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder={`${copy.nameLabel} (${fb.name})`}
                          value={m.name}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              members: d.members.map((item, i) =>
                                i === idx ? { ...item, name: e.target.value } : item
                              ),
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder={`${copy.roleLabel} (${fb.role})`}
                          value={m.role}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              members: d.members.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder={copy.noteLabel}
                        value={m.note}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            members: d.members.map((item, i) =>
                              i === idx ? { ...item, note: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-[#E6D7C3] dark:border-[#3E3026] bg-[#F2EBE1]/50 dark:bg-[#18120E]">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#705A4A] dark:text-[#BCA68E] hover:text-[#8C3B2B] dark:hover:text-[#F09A89] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {copy.resetBtn}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] px-4 py-2 text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/60 dark:hover:bg-[#33271F] cursor-pointer"
                >
                  {copy.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A3222] dark:bg-[#E6D7C3] hover:bg-[#5C735B] dark:hover:bg-[#F9F5F0] px-4 py-2 text-xs font-semibold text-[#F9F5F0] dark:text-[#2E1E14] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {copy.saveBtn}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
