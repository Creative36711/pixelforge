'use client';

import { useEffect, useState, useRef } from 'react';
import { adminAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { GENRE_LABELS, Genre, GamePatch } from '@/types';
import {
  Plus, Search, Edit, EyeOff, Eye, RefreshCw, Image, X, Youtube,
  Rocket, Trash2, ChevronDown, ChevronUp, Pencil, Check,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const GENRES = Object.entries(GENRE_LABELS) as [Genre, string][];

// ❌ gameUrl убран
const emptyGame = {
  slug: '',
  title: '',
  description: '',
  shortDesc: '',
  price: 0,
  coverUrl: '',
  screenshots: [] as string[],
  genre: 'PLATFORMER' as Genre,
  tags: [] as string[],
  isFree: false,
  avgPlayTime: 30,
  version: '1.0.0',
  youtubeVideoId: '',
};

// ─── Helpers ────────────────────────────────────────────

function getApiError(error: any): string {
  const message = error?.response?.data?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message || error?.response?.data?.error || 'Неизвестная ошибка';
}

function extractYouTubeId(value?: string | null): string {
  if (!value?.trim()) return '';
  const input = value.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;
  return (
    input.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/)?.[1] ||
    input.match(/[?&]v=([a-zA-Z0-9_-]{11})/)?.[1] ||
    input.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/)?.[1] ||
    input.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/)?.[1] ||
    ''
  );
}

// ❌ gameUrl убран из payload
function buildGamePayload(game: any, isUpdate = false) {
  const payload: Record<string, any> = {
    slug: String(game.slug ?? '').trim(),
    title: String(game.title ?? '').trim(),
    description: String(game.description ?? '').trim(),
    shortDesc: String(game.shortDesc ?? '').trim(),
    price: Number(game.price ?? 0),
    coverUrl: String(game.coverUrl ?? '').trim(),
    screenshots: Array.isArray(game.screenshots) ? game.screenshots : [],
    genre: game.genre ?? 'PLATFORMER',
    tags: (() => {
      const raw = game._tagsRaw != null
        ? game._tagsRaw
        : Array.isArray(game.tags)
          ? game.tags.join(', ')
          : '';
      return String(raw).split(',').map((t: string) => t.trim()).filter(Boolean);
    })(),
    isFree: Boolean(game.isFree),
    avgPlayTime: Number(game.avgPlayTime ?? 30),
    version: String(game.version ?? '1.0.0').trim(),
    youtubeVideoId: extractYouTubeId(game.youtubeVideoId),
  };
  if (isUpdate) {
    payload.isActive      = Boolean(game.isActive ?? true);
    payload.isEarlyAccess = Boolean(game.isEarlyAccess ?? false);
  }
  return payload;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Cover Uploader ─────────────────────────────────────

function CoverUploader({
  coverUrl,
  onChange,
}: {
  coverUrl: string;
  onChange: (url: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Файл должен быть изображением');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Файл слишком большой (макс. 5 MB)');
      return;
    }
    setIsUploading(true);
    try {
      const base64 = await fileToBase64(file);
      onChange(base64);
      toast.success('Обложка загружена');
    } catch {
      toast.error('Ошибка при чтении файла');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const isBase64 = coverUrl.startsWith('data:');
  const isUrl = !isBase64 && coverUrl.startsWith('http');
  const hasImage = isBase64 || isUrl;

  return (
    <div>
      <label className="block text-xs text-pf-text-muted mb-2">
        Обложка игры
        <span className="ml-1 text-pf-text-muted/60">(рекомендуется 16:9, макс. 5 MB)</span>
      </label>

      {hasImage ? (
        <div
          className="relative group mb-3 rounded-lg overflow-hidden border border-pf-border bg-pf-darker"
          style={{ aspectRatio: '16/9' }}
        >
          <img
            src={coverUrl}
            alt="Обложка"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100
                          transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-pf-accent/90 hover:bg-pf-accent
                         text-white text-xs font-medium transition-colors
                         flex items-center gap-1.5"
            >
              <Image size={13} />
              Заменить файлом
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-3 py-1.5 rounded-lg bg-red-500/90 hover:bg-red-500
                         text-white text-xs font-medium transition-colors
                         flex items-center gap-1.5"
            >
              <X size={13} />
              Удалить
            </button>
          </div>
          <div className="absolute top-2 left-2">
            <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur
                             text-white text-[10px] font-medium">
              {isBase64 ? '📁 Загружен файл' : '🔗 URL'}
            </span>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onClick={() => fileInputRef.current?.click()}
          className={`mb-3 rounded-lg border-2 border-dashed transition-all cursor-pointer
                      flex flex-col items-center justify-center gap-2 p-6
                      ${isDragOver
                        ? 'border-pf-accent bg-pf-accent/10 scale-[1.01]'
                        : 'border-pf-border hover:border-pf-accent/50 hover:bg-pf-accent/5'
                      }`}
          style={{ aspectRatio: '16/9' }}
        >
          {isUploading ? (
            <>
              <div className="w-8 h-8 border-2 border-pf-accent/40 border-t-pf-accent
                              rounded-full animate-spin" />
              <p className="text-sm text-pf-text-muted">Загрузка...</p>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-pf-surface-light flex items-center
                              justify-center">
                <Image size={24} className="text-pf-text-muted" />
              </div>
              <div className="text-center">
                <p className="text-sm text-pf-text-secondary font-medium">
                  {isDragOver ? 'Отпустите файл' : 'Перетащите изображение сюда'}
                </p>
                <p className="text-xs text-pf-text-muted mt-0.5">
                  или нажмите для выбора файла
                </p>
                <p className="text-[10px] text-pf-text-muted/60 mt-1">
                  PNG, JPG, WEBP · рекомендуется 16:9
                </p>
              </div>
            </>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = '';
        }}
      />

      <div>
        <label className="block text-[10px] text-pf-text-muted mb-1">
          Или вставьте прямую ссылку на изображение:
        </label>
        <input
          type="text"
          value={isBase64 ? '' : coverUrl}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://example.com/cover.jpg"
          className="steam-input text-xs py-1.5"
        />
        {isBase64 && (
          <p className="text-[10px] text-pf-text-muted mt-1">
            * Сейчас используется загруженный файл. Введите URL, чтобы заменить его ссылкой.
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Screenshot Uploader ────────────────────────────────

function ScreenshotUploader({
  screenshots,
  onChange,
}: {
  screenshots: string[];
  onChange: (s: string[]) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFiles = async (files: FileList) => {
    setIsUploading(true);
    try {
      const added: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name} не является изображением`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} слишком большой (макс. 5 MB)`);
          continue;
        }
        const base64 = await fileToBase64(file);
        added.push(base64);
      }
      if (added.length) onChange([...screenshots, ...added]);
    } finally {
      setIsUploading(false);
    }
  };

  const remove = (index: number) =>
    onChange(screenshots.filter((_, i) => i !== index));

  return (
    <div>
      <label className="block text-xs text-pf-text-muted mb-2">
        Скриншоты ({screenshots.length}/8)
      </label>

      {screenshots.length > 0 && (
        <div className="grid grid-cols-3 gap-2 mb-3">
          {screenshots.map((src, i) => (
            <div
              key={i}
              className="relative group aspect-video bg-pf-darker rounded-lg overflow-hidden
                         border border-pf-border"
            >
              <img
                src={src}
                alt={`Screenshot ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute top-1 right-1 p-0.5 rounded-full bg-red-500/80 text-white
                           opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={10} />
              </button>
              <div className="absolute bottom-0 inset-x-0 bg-black/50 text-[10px] text-white
                              text-center py-0.5 opacity-0 group-hover:opacity-100
                              transition-opacity">
                {i + 1}
              </div>
            </div>
          ))}
        </div>
      )}

      {screenshots.length < 8 && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full border-2 border-dashed border-pf-border rounded-lg p-4 text-center
                       hover:border-pf-accent/50 hover:bg-pf-accent/5 transition-all
                       text-pf-text-muted text-sm flex items-center justify-center gap-2"
          >
            {isUploading
              ? <div className="w-4 h-4 border-2 border-pf-accent/50 border-t-pf-accent
                                rounded-full animate-spin" />
              : <Image size={16} />}
            {isUploading ? 'Загрузка...' : 'Загрузить скриншоты (макс. 5 MB каждый)'}
          </button>
        </>
      )}
    </div>
  );
}

// ─── Game Form ──────────────────────────────────────────

function GameForm({
  data,
  onChange,
  isEdit,
}: {
  data: any;
  onChange: (d: any) => void;
  isEdit?: boolean;
}) {
  // ❌ gameUrl убран из textFields
  const textFields: [string, string][] = [
    ['slug',      'Slug (URL)'],
    ['title',     'Название'],
    ['shortDesc', 'Краткое описание'],
    ['version',   'Версия'],
  ];

  const numberFields: [string, string][] = [
    ['price',       'Цена (Sparks)'],
    ['avgPlayTime', 'Время прохождения (мин)'],
  ];

  const tagsDisplayValue = data._tagsRaw != null
    ? data._tagsRaw
    : Array.isArray(data.tags)
      ? data.tags.join(', ')
      : '';

  return (
    <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
      <CoverUploader
        coverUrl={data.coverUrl ?? ''}
        onChange={(url) => onChange({ ...data, coverUrl: url })}
      />

      <div className="border-t border-pf-border pt-1" />

      {textFields.map(([key, label]) => (
        <div key={key}>
          <label className="block text-xs text-pf-text-muted mb-1">{label}</label>
          <input
            type="text"
            value={data[key] ?? ''}
            onChange={(e) => onChange({ ...data, [key]: e.target.value })}
            className="steam-input text-sm py-2"
          />
        </div>
      ))}

      {numberFields.map(([key, label]) => (
        <div key={key}>
          <label className="block text-xs text-pf-text-muted mb-1">{label}</label>
          <input
            type="number"
            value={data[key] ?? 0}
            onChange={(e) => onChange({ ...data, [key]: Number(e.target.value) })}
            className="steam-input text-sm py-2"
          />
        </div>
      ))}

      <div>
        <label className="block text-xs text-pf-text-muted mb-1 flex items-center gap-1">
          <Youtube size={12} className="text-red-400" />
          YouTube Shorts — URL или ID (необязательно)
        </label>
        <input
          type="text"
          value={data.youtubeVideoId ?? ''}
          onChange={(e) => onChange({ ...data, youtubeVideoId: e.target.value })}
          placeholder="https://www.youtube.com/shorts/xHN1Cw2OLtA"
          className="steam-input text-sm py-2"
        />
        <p className="text-[10px] text-pf-text-muted mt-1">
          Вставьте полную ссылку на Shorts или только ID из неё
        </p>
      </div>

      <div>
        <label className="block text-xs text-pf-text-muted mb-1">Описание</label>
        <textarea
          value={data.description ?? ''}
          onChange={(e) => onChange({ ...data, description: e.target.value })}
          rows={3}
          className="steam-input text-sm resize-none"
        />
      </div>

      <div>
        <label className="block text-xs text-pf-text-muted mb-1">Жанр</label>
        <select
          value={data.genre ?? 'PLATFORMER'}
          onChange={(e) => onChange({ ...data, genre: e.target.value })}
          className="steam-input text-sm py-2"
        >
          {GENRES.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs text-pf-text-muted mb-1">
          Теги (через запятую)
        </label>
        <input
          type="text"
          value={tagsDisplayValue}
          onChange={(e) => {
            const raw = e.target.value;
            onChange({ ...data, _tagsRaw: raw });
          }}
          onBlur={(e) => {
            const raw = e.target.value;
            const parsed = raw.split(',').map((t: string) => t.trim()).filter(Boolean);
            onChange({ ...data, tags: parsed, _tagsRaw: undefined });
          }}
          className="steam-input text-sm py-2"
          placeholder="экшн, приключения, мультиплеер"
        />
        <p className="text-[10px] text-pf-text-muted mt-1">
          Введите теги через запятую и пробел
        </p>
      </div>

      <ScreenshotUploader
        screenshots={data.screenshots ?? []}
        onChange={(s) => onChange({ ...data, screenshots: s })}
      />

      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={data.isFree ?? false}
            onChange={(e) => onChange({ ...data, isFree: e.target.checked })}
          />
          Бесплатная
        </label>

        {isEdit && (
          <>
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={data.isEarlyAccess ?? false}
                onChange={(e) => onChange({ ...data, isEarlyAccess: e.target.checked })}
              />
              <span className="flex items-center gap-1.5">
                <Rocket size={14} className="text-amber-400" />
                Ранний доступ
                <span className="text-[10px] text-pf-text-muted">
                  (видна всем, играть — только Premium/Tester/Mod/Dev)
                </span>
              </span>
            </label>

            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={data.isActive ?? false}
                onChange={(e) => onChange({ ...data, isActive: e.target.checked })}
              />
              <span className="flex items-center gap-1.5">
                <Eye size={14} className="text-pf-positive" />
                Активна (доступна всем)
              </span>
            </label>

            {data.isEarlyAccess && data.isActive && (
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-300">
                ⚠️ Если игра одновременно в раннем доступе и активна — она будет показана всем,
                и играть смогут все. Рекомендуется снять одну из галочек.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── Patch Manager ──────────────────────────────────────

interface PatchManagerProps {
  game: any;
  onClose: () => void;
}

function PatchManager({ game, onClose }: PatchManagerProps) {
  const [patches, setPatches] = useState<GamePatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [newPatch, setNewPatch] = useState({ version: '', title: '', content: '' });
  const [isAdding, setIsAdding] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ version: '', title: '', content: '' });
  const [isSaving, setIsSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadPatches();
  }, []);

  const loadPatches = async () => {
    setIsLoading(true);
    try {
      const { data } = await adminAPI.getGamePatches(game.id);
      setPatches(data.patches ?? []);
    } catch {
      setPatches([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newPatch.version.trim() || !newPatch.title.trim() || !newPatch.content.trim()) {
      toast.error('Заполните все поля патча');
      return;
    }
    setIsAdding(true);
    try {
      await adminAPI.createPatch(game.id, newPatch);
      toast.success('Патч добавлен');
      setNewPatch({ version: '', title: '', content: '' });
      setIsAddOpen(false);
      loadPatches();
    } catch (e: any) {
      toast.error(getApiError(e));
    } finally {
      setIsAdding(false);
    }
  };

  const startEdit = (patch: GamePatch) => {
    setEditingId(patch.id);
    setEditData({ version: patch.version, title: patch.title, content: patch.content });
    setExpandedId(patch.id);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    if (!editData.version.trim() || !editData.title.trim() || !editData.content.trim()) {
      toast.error('Заполните все поля');
      return;
    }
    setIsSaving(true);
    try {
      await adminAPI.updatePatch(editingId, editData);
      toast.success('Патч обновлён');
      setEditingId(null);
      loadPatches();
    } catch (e: any) {
      toast.error(getApiError(e));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (patchId: string) => {
    setDeletingId(patchId);
    try {
      await adminAPI.deletePatch(patchId);
      toast.success('Патч удалён');
      setPatches(prev => prev.filter(p => p.id !== patchId));
    } catch (e: any) {
      toast.error(getApiError(e));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-pf-text">{game.title}</h3>
          <p className="text-xs text-pf-text-muted mt-0.5">
            Текущая версия: <span className="font-mono text-pf-accent-light">v{game.version}</span>
            {' · '}{patches.length} патч{patches.length === 1 ? '' : patches.length < 5 ? 'а' : 'ей'}
          </p>
        </div>
      </div>

      <div className="max-h-[50vh] overflow-y-auto space-y-2 pr-1">
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-14 rounded-lg bg-pf-surface-light animate-pulse" />
            ))}
          </div>
        ) : patches.length === 0 ? (
          <div className="rounded-lg border border-dashed border-pf-border p-6 text-center">
            <RefreshCw size={24} className="text-pf-text-muted mx-auto mb-2" />
            <p className="text-sm text-pf-text-muted">Патчей ещё нет</p>
            <p className="text-xs text-pf-text-muted/60 mt-1">
              Добавьте первое обновление ниже
            </p>
          </div>
        ) : (
          patches.map((patch) => {
            const isEditing = editingId === patch.id;
            const isExpanded = expandedId === patch.id;

            return (
              <div
                key={patch.id}
                className={`rounded-lg border transition-colors ${
                  isEditing
                    ? 'border-pf-accent bg-pf-accent/5'
                    : 'border-pf-border bg-pf-surface-light'
                }`}
              >
                {isEditing ? (
                  <div className="p-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-pf-text-muted mb-1">Версия</label>
                        <input
                          type="text"
                          value={editData.version}
                          onChange={(e) => setEditData({ ...editData, version: e.target.value })}
                          className="steam-input text-sm py-1.5"
                          placeholder="1.2.0"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-pf-text-muted mb-1">Заголовок</label>
                        <input
                          type="text"
                          value={editData.title}
                          onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                          className="steam-input text-sm py-1.5"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-pf-text-muted mb-1">Содержимое</label>
                      <textarea
                        value={editData.content}
                        onChange={(e) => setEditData({ ...editData, content: e.target.value })}
                        rows={4}
                        className="steam-input text-sm resize-none"
                        placeholder={'• Изменение 1\n• Изменение 2'}
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={cancelEdit}
                        className="px-3 py-1.5 rounded-lg text-xs text-pf-text-muted
                                   hover:bg-pf-surface-hover transition-colors"
                      >
                        Отмена
                      </button>
                      <button
                        onClick={handleSaveEdit}
                        disabled={isSaving}
                        className="px-3 py-1.5 rounded-lg text-xs bg-pf-accent hover:bg-pf-accent/90
                                   text-white font-medium transition-colors flex items-center gap-1.5
                                   disabled:opacity-50"
                      >
                        {isSaving
                          ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                          : <Check size={12} />
                        }
                        Сохранить
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div
                      className="flex items-center gap-3 p-3 cursor-pointer select-none"
                      onClick={() => setExpandedId(isExpanded ? null : patch.id)}
                    >
                      <span className="font-mono text-xs px-2 py-0.5 rounded
                                       bg-pf-accent/15 text-pf-accent-light border border-pf-accent/20
                                       flex-shrink-0">
                        v{patch.version}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{patch.title}</p>
                        <p className="text-[10px] text-pf-text-muted">
                          {formatDate(patch.createdAt)}
                        </p>
                      </div>
                      <div
                        className="flex items-center gap-1 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => startEdit(patch)}
                          className="p-1.5 rounded hover:bg-pf-surface-hover text-pf-text-muted
                                     hover:text-pf-text transition-colors"
                          title="Редактировать"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(patch.id)}
                          disabled={deletingId === patch.id}
                          className="p-1.5 rounded hover:bg-red-500/10 text-pf-text-muted
                                     hover:text-red-400 transition-colors disabled:opacity-40"
                          title="Удалить патч"
                        >
                          {deletingId === patch.id
                            ? <div className="w-3 h-3 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                            : <Trash2 size={13} />
                          }
                        </button>
                      </div>
                      <div className="text-pf-text-muted flex-shrink-0">
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-3 pb-3 border-t border-pf-border pt-2">
                        <pre className="text-xs text-pf-text-secondary whitespace-pre-wrap
                                        font-sans leading-relaxed">
                          {patch.content}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-pf-border pt-3">
        {!isAddOpen ? (
          <button
            onClick={() => setIsAddOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg
                       border-2 border-dashed border-pf-border hover:border-pf-accent/50
                       hover:bg-pf-accent/5 transition-all text-pf-text-muted hover:text-pf-text
                       text-sm"
          >
            <Plus size={16} />
            Добавить патч
          </button>
        ) : (
          <div className="space-y-2 rounded-lg border border-pf-accent/30 bg-pf-accent/5 p-3">
            <p className="text-xs font-medium text-pf-accent-light">Новый патч</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-pf-text-muted mb-1">Версия</label>
                <input
                  type="text"
                  value={newPatch.version}
                  onChange={(e) => setNewPatch({ ...newPatch, version: e.target.value })}
                  placeholder="1.2.0"
                  className="steam-input text-sm py-1.5"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-[10px] text-pf-text-muted mb-1">Заголовок</label>
                <input
                  type="text"
                  value={newPatch.title}
                  onChange={(e) => setNewPatch({ ...newPatch, title: e.target.value })}
                  className="steam-input text-sm py-1.5"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] text-pf-text-muted mb-1">Содержимое</label>
              <textarea
                value={newPatch.content}
                onChange={(e) => setNewPatch({ ...newPatch, content: e.target.value })}
                rows={4}
                className="steam-input text-sm resize-none"
                placeholder={'• Изменение 1\n• Изменение 2'}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setNewPatch({ version: '', title: '', content: '' });
                }}
                className="px-3 py-1.5 rounded-lg text-xs text-pf-text-muted
                           hover:bg-pf-surface-hover transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={handleAdd}
                disabled={isAdding}
                className="px-3 py-1.5 rounded-lg text-xs bg-pf-accent hover:bg-pf-accent/90
                           text-white font-medium transition-colors flex items-center gap-1.5
                           disabled:opacity-50"
              >
                {isAdding
                  ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                  : <Plus size={12} />
                }
                Добавить
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────

export default function AdminGamesPage() {
  const [games, setGames] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [newGame, setNewGame] = useState<any>({ ...emptyGame });
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [editGame, setEditGame] = useState<any | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const [patchGame, setPatchGame] = useState<any | null>(null);
  const [isPatchOpen, setIsPatchOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { loadGames(); }, [page, search]);

  const loadGames = async () => {
    setIsLoading(true);
    try {
      const { data } = await adminAPI.getGames({
        page,
        limit: 20,
        search: search || undefined,
      });
      setGames(data.games);
      setTotal(data.total);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    setIsSubmitting(true);
    try {
      const payload = buildGamePayload(newGame, false);
      await adminAPI.createGame(payload);
      toast.success('Игра создана и отправлена в ранний доступ');
      setIsCreateOpen(false);
      setNewGame({ ...emptyGame });
      loadGames();
    } catch (e: any) {
      toast.error(getApiError(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!editGame) return;
    setIsSubmitting(true);
    try {
      const payload = buildGamePayload(editGame, true);
      await adminAPI.updateGame(editGame.id, payload);
      toast.success('Игра обновлена');
      setIsEditOpen(false);
      setEditGame(null);
      loadGames();
    } catch (e: any) {
      toast.error(getApiError(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  // ❌ gameUrl убран из openEdit
  const openEdit = (game: any) => {
    setEditGame({
      id:             game.id,
      slug:           game.slug ?? '',
      title:          game.title ?? '',
      description:    game.description ?? '',
      shortDesc:      game.shortDesc ?? '',
      price:          game.price ?? 0,
      coverUrl:       game.coverUrl ?? '',
      screenshots:    Array.isArray(game.screenshots) ? [...game.screenshots] : [],
      genre:          game.genre ?? 'PLATFORMER',
      tags:           Array.isArray(game.tags) ? [...game.tags] : [],
      isFree:         game.isFree ?? false,
      isActive:       game.isActive ?? false,
      isEarlyAccess:  game.isEarlyAccess ?? false,
      avgPlayTime:    game.avgPlayTime ?? 30,
      version:        game.version ?? '1.0.0',
      youtubeVideoId: game.youtubeVideoId ?? '',
      _tagsRaw:       undefined,
    });
    setIsEditOpen(true);
  };

  const handleToggleEarlyAccess = async (game: any) => {
    try {
      if (game.isEarlyAccess) {
        await adminAPI.updateGame(game.id, { isEarlyAccess: false, isActive: true });
        toast.success(`"${game.title}" выпущена — теперь доступна всем`);
      } else if (game.isActive) {
        await adminAPI.updateGame(game.id, { isActive: false });
        toast.success(`"${game.title}" деактивирована`);
      } else {
        await adminAPI.updateGame(game.id, { isEarlyAccess: true });
        toast.success(`"${game.title}" возвращена в ранний доступ`);
      }
      loadGames();
    } catch (e: any) {
      toast.error(getApiError(e));
    }
  };

  const handleHardDelete = async () => {
    if (!deleteTarget) return;
    setIsSubmitting(true);
    try {
      await adminAPI.hardDeleteGame(deleteTarget.id);
      toast.success(`"${deleteTarget.title}" полностью удалена`);
      setIsDeleteOpen(false);
      setDeleteTarget(null);
      loadGames();
    } catch (e: any) {
      toast.error(getApiError(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  function GameStatusBadge({ game }: { game: any }) {
    if (game.isEarlyAccess) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full
                         bg-amber-500/15 text-amber-300 border border-amber-500/25 font-medium">
          <Rocket size={10} />
          Ранний доступ
        </span>
      );
    }
    if (!game.isActive) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full
                         bg-red-500/15 text-red-400 border border-red-500/25 font-medium">
          <EyeOff size={10} />
          Деактивирована
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full
                       bg-green-500/15 text-green-400 border border-green-500/25 font-medium">
        <Eye size={10} />
        Активна
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black">Игры</h1>
          <p className="text-pf-text-muted mt-1">Всего: {total}</p>
        </div>
        <Button
          onClick={() => { setNewGame({ ...emptyGame }); setIsCreateOpen(true); }}
          className="gap-2"
        >
          <Plus size={16} />
          Добавить игру
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-pf-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Поиск по названию или slug..."
          className="steam-input pl-10"
        />
      </div>

      <div className="flex items-center gap-4 text-xs text-pf-text-muted">
        <span className="flex items-center gap-1.5">
          <Rocket size={12} className="text-amber-400" />
          Ранний доступ — видна всем, играют только Premium+
        </span>
        <span className="flex items-center gap-1.5">
          <Eye size={12} className="text-green-400" />
          Активна — доступна всем
        </span>
        <span className="flex items-center gap-1.5">
          <EyeOff size={12} className="text-red-400" />
          Деактивирована — скрыта
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="steam-card p-4 h-20 animate-pulse" />
          ))}
        </div>
      ) : games.length === 0 ? (
        <div className="steam-card p-12 text-center text-pf-text-muted">
          Игры не найдены
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <div
              key={game.id}
              className={`steam-card p-4 flex items-center gap-4 transition-opacity ${
                !game.isActive && !game.isEarlyAccess ? 'opacity-50' : ''
              }`}
            >
              <div className="w-16 h-16 rounded-lg bg-pf-surface-light flex items-center
                              justify-center flex-shrink-0 overflow-hidden border border-pf-border">
                {game.coverUrl ? (
                  <img
                    src={game.coverUrl}
                    alt={game.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const el = e.target as HTMLImageElement;
                      el.style.display = 'none';
                      const parent = el.parentElement;
                      if (parent && !parent.querySelector('.fallback-letter')) {
                        const span = document.createElement('span');
                        span.className = 'fallback-letter text-xl font-black text-pf-accent-light/40';
                        span.textContent = game.title[0];
                        parent.appendChild(span);
                      }
                    }}
                  />
                ) : (
                  <span className="text-xl font-black text-pf-accent-light/40">
                    {game.title[0]}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="font-bold truncate">{game.title}</p>
                  <Badge variant="genre">{GENRE_LABELS[game.genre as Genre]}</Badge>
                  <span className="text-xs font-mono text-pf-accent-light">
                    v{game.version}
                  </span>
                  <GameStatusBadge game={game} />
                  {game.youtubeVideoId && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/15
                                     text-red-400 border border-red-500/20
                                     flex items-center gap-0.5">
                      <Youtube size={10} /> Shorts
                    </span>
                  )}
                </div>
                <p className="text-xs text-pf-text-muted">{game.slug}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-pf-text-muted">
                  <span>🎮 {game.totalPlays} прохождений</span>
                  <span>🖼️ {(game.screenshots ?? []).length} скриншотов</span>
                  <button
                    onClick={() => { setPatchGame(game); setIsPatchOpen(true); }}
                    className="flex items-center gap-1 hover:text-pf-accent-light transition-colors"
                    title="Управление патчами"
                  >
                    <RefreshCw size={11} />
                    {game._count?.patches ?? 0} патч
                    {(game._count?.patches ?? 0) === 1 ? '' :
                     (game._count?.patches ?? 0) < 5 ? 'а' : 'ей'}
                  </button>
                  <span>⭐ {Math.round(game.avgRating)}%</span>
                  <span>{game.isFree ? 'Бесплатная' : `${game.price} Sparks`}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => openEdit(game)}
                  className="p-2 rounded hover:bg-pf-surface-hover text-pf-text-muted
                             hover:text-pf-text transition-colors"
                  title="Редактировать"
                >
                  <Edit size={16} />
                </button>

                <button
                  onClick={() => { setPatchGame(game); setIsPatchOpen(true); }}
                  className="p-2 rounded hover:bg-pf-surface-hover text-pf-text-muted
                             hover:text-pf-accent-light transition-colors"
                  title="Управление патчами"
                >
                  <RefreshCw size={16} />
                </button>

                <button
                  onClick={() => handleToggleEarlyAccess(game)}
                  className={`p-2 rounded transition-colors ${
                    game.isEarlyAccess
                      ? 'hover:bg-green-500/10 text-amber-400 hover:text-green-400'
                      : game.isActive
                        ? 'hover:bg-pf-surface-hover text-pf-text-muted hover:text-amber-400'
                        : 'hover:bg-amber-500/10 text-pf-text-muted hover:text-amber-400'
                  }`}
                  title={
                    game.isEarlyAccess
                      ? 'Выпустить (сделать активной)'
                      : game.isActive
                        ? 'Деактивировать'
                        : 'Вернуть в ранний доступ'
                  }
                >
                  {game.isEarlyAccess
                    ? <Rocket size={16} />
                    : game.isActive
                      ? <EyeOff size={16} />
                      : <Eye size={16} />
                  }
                </button>

                <button
                  onClick={() => { setDeleteTarget(game); setIsDeleteOpen(true); }}
                  className="p-2 rounded hover:bg-red-500/10 text-pf-text-muted
                             hover:text-red-400 transition-colors"
                  title="Удалить полностью"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {total > 20 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Назад
          </Button>
          <span className="text-sm text-pf-text-muted">
            {page} / {Math.ceil(total / 20)}
          </span>
          <Button variant="secondary" size="sm" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage((p) => p + 1)}>
            Далее
          </Button>
        </div>
      )}

      {/* Модал: создание */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Создать игру"
        className="max-w-2xl"
      >
        <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300">
          🚀 Новая игра автоматически попадёт в <strong>ранний доступ</strong>.
          Поиграть смогут Premium, Tester, Moderator и Developer.
          После проверки переведите игру в статус «Активна».
        </div>
        <GameForm data={newGame} onChange={setNewGame} isEdit={false} />
        <div className="flex gap-3 mt-4">
          <Button variant="secondary" onClick={() => setIsCreateOpen(false)} className="flex-1">
            Отмена
          </Button>
          <Button onClick={handleCreate} isLoading={isSubmitting} className="flex-1">
            Создать
          </Button>
        </div>
      </Modal>

      {/* Модал: редактирование */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => { setIsEditOpen(false); setEditGame(null); }}
        title={`Редактировать: ${editGame?.title ?? ''}`}
        className="max-w-2xl"
      >
        {editGame && (
          <GameForm data={editGame} onChange={setEditGame} isEdit />
        )}
        <div className="flex gap-3 mt-4">
          <Button
            variant="secondary"
            onClick={() => { setIsEditOpen(false); setEditGame(null); }}
            className="flex-1"
          >
            Отмена
          </Button>
          <Button onClick={handleUpdate} isLoading={isSubmitting} className="flex-1">
            Сохранить
          </Button>
        </div>
      </Modal>

      {/* Модал: патчи */}
      <Modal
        isOpen={isPatchOpen}
        onClose={() => { setIsPatchOpen(false); setPatchGame(null); loadGames(); }}
        title="Список обновлений"
        className="max-w-xl"
      >
        {patchGame && (
          <PatchManager
            game={patchGame}
            onClose={() => { setIsPatchOpen(false); setPatchGame(null); loadGames(); }}
          />
        )}
      </Modal>

      {/* Модал: удаление */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => { setIsDeleteOpen(false); setDeleteTarget(null); }}
        title="Удалить игру полностью?"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/25">
            <p className="text-sm text-red-300 font-medium mb-2">
              ⚠️ Это действие необратимо!
            </p>
            <p className="text-xs text-red-200/80 leading-relaxed">
              Игра <strong>«{deleteTarget?.title}»</strong> будет полностью удалена из базы данных
              вместе со всеми отзывами, историей прохождений и записями в библиотеках пользователей.
            </p>
          </div>
          <p className="text-sm text-pf-text-secondary">
            Если вы хотите временно скрыть игру — используйте деактивацию вместо удаления.
          </p>
        </div>
        <div className="flex gap-3 mt-6">
          <Button
            variant="secondary"
            onClick={() => { setIsDeleteOpen(false); setDeleteTarget(null); }}
            className="flex-1"
          >
            Отмена
          </Button>
          <button
            onClick={handleHardDelete}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600
                       text-white font-medium text-sm transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2"
          >
            {isSubmitting
              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Trash2 size={16} />
            }
            Удалить навсегда
          </button>
        </div>
      </Modal>
    </div>
  );
}