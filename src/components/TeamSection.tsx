import { useEffect, useState, type FormEvent } from 'react';
import { Crown, GraduationCap, Pencil, RotateCcw, Save, Users, X } from 'lucide-react';
import { useLanguage, type Language } from '../context/LanguageContext';
import { Reveal } from './Reveal';

interface TeamMember {
  id: string;
  name: string;
  role: string;
}

interface TeamData {
  mentor: TeamMember;
  leader: TeamMember;
  members: TeamMember[];
}

const TEAM_STORAGE_KEY = 'gaoxanh_team_data_v2';

const DEFAULT_TEAM_DATA: TeamData = {
  mentor: {
    id: 'mentor',
    name: 'ThS. Nguyễn Thị Dung',
    role: '',
  },
  leader: {
    id: 'leader',
    name: 'Đặng Phi Hổ',
    role: '',
  },
  members: [
    { id: 'm1', name: 'Nguyễn Thành Trung', role: '' },
    { id: 'm2', name: 'Huỳnh Trần Quỳnh Như', role: '' },
    { id: 'm3', name: 'Lê Thị Khánh Trang', role: '' },
    { id: 'm4', name: 'Trần Thị Kiều Xuân', role: '' },
    { id: 'm5', name: 'Lê Thị Bích Ngọc', role: '' },
    { id: 'm6', name: 'Hồ Việt Hà', role: '' },
    { id: 'm7', name: 'Nguyễn Thị Cẩm Ly', role: '' },
    { id: 'm8', name: 'Phan Thị Hồng Ni', role: '' },
    { id: 'm9', name: 'Nguyễn Võ Minh Thông', role: '' },
    { id: 'm10', name: 'Đoàn Quang Khôi', role: '' },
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
    mentorDefaultRole: string;
    leaderBadge: string;
    leaderDefaultRole: string;
    membersHeading: string;
    memberDefaultRole: string;
    nameLabel: string;
    roleLabel: string;
    editorTitle: string;
    editorHint: string;
  }
> = {
  vi: {
    eyebrow: 'Con người phía sau Gáo Xanh',
    title: 'Đội Ngũ & Giáo Viên Hướng Dẫn',
    subtitle:
      'Dự án khởi nguồn từ tinh thần “Dám nghĩ dám làm” — kết hợp sự hướng dẫn tận tâm từ giảng viên cùng tinh thần đoàn kết của tập thể thực hiện.',
    editBtn: 'Chỉnh sửa',
    saveBtn: 'Lưu thay đổi',
    cancelBtn: 'Hủy',
    resetBtn: 'Khôi phục mặc định',
    mentorBadge: 'Giáo viên hướng dẫn',
    mentorDefaultRole: 'GVHD dự án Gáo Xanh',
    leaderBadge: 'Trưởng nhóm',
    leaderDefaultRole: 'Điều phối & phụ trách chung',
    membersHeading: 'Thành viên thực hiện (10 thành viên)',
    memberDefaultRole: 'Thành viên',
    nameLabel: 'Họ và tên',
    roleLabel: 'Vai trò (tùy chọn)',
    editorTitle: 'Chỉnh sửa thông tin GVHD & Đội ngũ',
    editorHint: 'Các thay đổi được lưu trực tiếp trên trình duyệt của bạn.',
  },
  en: {
    eyebrow: 'People Behind Gáo Xanh',
    title: 'Our Team & Faculty Mentor',
    subtitle:
      'Born from the spirit “Dare to Think, Dare to Do” — guided by dedicated faculty mentorship and brought to life by our student team.',
    editBtn: 'Edit',
    saveBtn: 'Save changes',
    cancelBtn: 'Cancel',
    resetBtn: 'Reset defaults',
    mentorBadge: 'Faculty Mentor',
    mentorDefaultRole: 'Advisor · Gáo Xanh Project',
    leaderBadge: 'Team Leader',
    leaderDefaultRole: 'Project Lead & Coordinator',
    membersHeading: 'Team Members (10 members)',
    memberDefaultRole: 'Member',
    nameLabel: 'Full name',
    roleLabel: 'Role (optional)',
    editorTitle: 'Edit Mentor & Team List',
    editorHint: 'Changes are saved locally in your browser.',
  },
  ru: {
    eyebrow: 'Люди за проектом Gáo Xanh',
    title: 'Команда и научный руководитель',
    subtitle:
      'Проект рождён из девиза «Смело мыслить — смело действовать» и объединяет поддержку преподавателя и нашу дружную команду.',
    editBtn: 'Изменить',
    saveBtn: 'Сохранить',
    cancelBtn: 'Отмена',
    resetBtn: 'Сбросить',
    mentorBadge: 'Научный руководитель',
    mentorDefaultRole: 'Куратор проекта Gáo Xanh',
    leaderBadge: 'Руководитель группы',
    leaderDefaultRole: 'Координация проекта',
    membersHeading: 'Участники команды (10)',
    memberDefaultRole: 'Участник',
    nameLabel: 'ФИО',
    roleLabel: 'Роль (необязательно)',
    editorTitle: 'Редактировать список команды',
    editorHint: 'Изменения сохраняются в вашем браузере.',
  },
  zh: {
    eyebrow: 'Gáo Xanh 背后的团队',
    title: '项目团队与指导老师',
    subtitle: '秉承“敢想敢做”的精神，在指导老师的悉心带领下，由团队成员共同打造。',
    editBtn: '编辑',
    saveBtn: '保存修改',
    cancelBtn: '取消',
    resetBtn: '恢复默认',
    mentorBadge: '指导老师',
    mentorDefaultRole: 'Gáo Xanh 项目指导老师',
    leaderBadge: '组长',
    leaderDefaultRole: '项目统筹负责人',
    membersHeading: '团队成员（10人）',
    memberDefaultRole: '成员',
    nameLabel: '姓名',
    roleLabel: '分工（可选）',
    editorTitle: '编辑指导老师与成员信息',
    editorHint: '修改会保存在本地浏览器中。',
  },
};

function loadTeamData(): TeamData {
  try {
    const raw = window.localStorage.getItem(TEAM_STORAGE_KEY);
    if (!raw) return DEFAULT_TEAM_DATA;
    const parsed = JSON.parse(raw) as TeamData;
    if (parsed && parsed.mentor && parsed.leader && Array.isArray(parsed.members)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TEAM_DATA;
}

function getInitials(name: string, fallback: string): string {
  const cleaned = name
    .replace(/^(ThS\.|TS\.|PGS\.|GS\.)\s*/i, '')
    .trim();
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

        {/* Highlight Row: Faculty Mentor & Team Leader */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          <Reveal className="h-full">
            <article className="h-full rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] p-6 sm:p-7 flex items-center gap-5 shadow-sm">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] flex items-center justify-center shrink-0 ring-4 ring-[#E6D7C3]/70 dark:ring-[#3E3026]">
                <GraduationCap className="w-8 h-8 sm:w-9 sm:h-9" />
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C735B] dark:text-[#9FC29D] mb-1">
                  {copy.mentorBadge}
                </div>
                <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-tight">
                  {team.mentor.name}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#6E5544] dark:text-[#D1BFA9] mt-1">
                  {team.mentor.role.trim() || copy.mentorDefaultRole}
                </p>
              </div>
            </article>
          </Reveal>

          <Reveal delayMs={80} className="h-full">
            <article className="h-full rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#5C735B]/45 dark:border-[#8AB089]/40 p-6 sm:p-7 flex items-center gap-5 shadow-sm">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#5C735B] text-[#F9F5F0] flex items-center justify-center shrink-0 ring-4 ring-[#5C735B]/20">
                <span className="font-serif-display text-2xl font-semibold">
                  {getInitials(team.leader.name, 'TN')}
                </span>
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C735B] dark:text-[#9FC29D] mb-1">
                  <Crown className="w-3.5 h-3.5" />
                  {copy.leaderBadge}
                </div>
                <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-tight">
                  {team.leader.name}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#6E5544] dark:text-[#D1BFA9] mt-1">
                  {team.leader.role.trim() || copy.leaderDefaultRole}
                </p>
              </div>
            </article>
          </Reveal>
        </div>

        {/* 10 Team Members Grid */}
        <div>
          <div className="flex items-center gap-2 mb-5">
            <Users className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E5544] dark:text-[#D1BFA9]">
              {copy.membersHeading}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {team.members.map((member, idx) => (
              <Reveal key={member.id} delayMs={(idx % 5) * 45} className="h-full">
                <article className="h-full flex items-center gap-3.5 rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] px-4 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#4A3222]/10 dark:hover:shadow-black/30">
                  <div className="w-11 h-11 rounded-full bg-[#5C735B]/15 dark:bg-[#5C735B]/25 border border-[#5C735B]/30 dark:border-[#8AB089]/35 text-[#4A3222] dark:text-[#F9F5F0] flex items-center justify-center shrink-0">
                    <span className="font-serif-display text-sm font-semibold tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-snug">
                      {member.name}
                    </h4>
                    <p className="text-[11px] font-medium text-[#5C735B] dark:text-[#9FC29D] mt-0.5 truncate">
                      {member.role.trim() || copy.memberDefaultRole}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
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

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {/* Mentor */}
              <div className="rounded-xl bg-[#F2EBE1] dark:bg-[#18120E] border border-[#E6D7C3] dark:border-[#3E3026] p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C735B] dark:text-[#9FC29D]">
                  {copy.mentorBadge}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder={copy.nameLabel}
                    value={draft.mentor.name}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, mentor: { ...d.mentor, name: e.target.value } }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder={copy.roleLabel}
                    value={draft.mentor.role}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, mentor: { ...d.mentor, role: e.target.value } }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                  />
                </div>
              </div>

              {/* Team Leader */}
              <div className="rounded-xl bg-[#F2EBE1] dark:bg-[#18120E] border border-[#E6D7C3] dark:border-[#3E3026] p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C735B] dark:text-[#9FC29D]">
                  {copy.leaderBadge}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder={copy.nameLabel}
                    value={draft.leader.name}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, leader: { ...d.leader, name: e.target.value } }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder={copy.roleLabel}
                    value={draft.leader.role}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, leader: { ...d.leader, role: e.target.value } }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] focus:outline-none"
                  />
                </div>
              </div>

              {/* Members */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6E5544] dark:text-[#D1BFA9]">
                  {copy.membersHeading}
                </p>
                {draft.members.map((m, idx) => (
                  <div
                    key={m.id}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-[#F2EBE1]/70 dark:bg-[#18120E] border border-[#E6D7C3] dark:border-[#3E3026] p-3"
                  >
                    <input
                      type="text"
                      placeholder={`${idx + 1}. ${copy.nameLabel}`}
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
                      placeholder={copy.roleLabel}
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
                ))}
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
