'use client';

import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Calendar,
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  ArrowLeft,
} from 'lucide-react';
import type { OutingsData } from '../lib/types';
import { assetPath } from '../lib/assetPath';

interface SubAlbumItem {
  id: string;
  title: string;
  cover: string;
  photoCount: number;
  photos: {
    id: string;
    filename: string;
    src: string;
    caption?: string;
  }[];
}

interface TravelViewProps {
  data: OutingsData;
  activeSubSection: string;
  onSubChange: (sub: string) => void;
}

export default function TravelView({
  data,
  activeSubSection,
  onSubChange,
}: TravelViewProps) {
  const activeAlbum =
    data.albums.find((a) => a.id === activeSubSection) || data.albums[0];

  const subAlbums: SubAlbumItem[] =
    ((activeAlbum as unknown as { subAlbums?: SubAlbumItem[] })?.subAlbums) || [];

  const [activeSubAlbumId, setActiveSubAlbumId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeSubAlbum =
    subAlbums.find((s) => s.id === activeSubAlbumId) || null;

  const displayedPhotos = activeSubAlbum
    ? activeSubAlbum.photos
    : activeAlbum?.photos || [];

  useEffect(() => {
    setActiveSubAlbumId(null);
    setLightboxIndex(null);
  }, [activeAlbum?.id]);

  useEffect(() => {
    setLightboxIndex(null);
  }, [activeSubAlbumId]);

  useEffect(() => {
    if (lightboxIndex === null || displayedPhotos.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % displayedPhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + displayedPhotos.length) % displayedPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, displayedPhotos.length]);

  if (!activeAlbum) {
    return (
      <div className="p-8 text-center text-slate-400">
        目前尚無旅遊相簿資料。
      </div>
    );
  }

  const totalPhotoCount =
    (activeAlbum.photos?.length || 0) +
    subAlbums.reduce((sum, s) => sum + (s.photos?.length || s.photoCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* 相簿標題與地點標籤列 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <MapPin className="w-6 h-6 text-amber-400" />
            {activeAlbum.location || (activeAlbum as unknown as { title?: string }).title || activeAlbum.id}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400 mt-1">
            {activeAlbum.date && (
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {activeAlbum.date}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Camera className="w-4 h-4" />
              共 {totalPhotoCount} 張照片
              {subAlbums.length > 0 && `・${subAlbums.length} 個子相簿`}
            </span>
          </div>
        </div>

        {/* 地點快速切換按鈕 */}
        <div className="flex flex-wrap gap-2">
          {data.albums.map((album) => {
            const label =
              album.location ||
              (album as unknown as { title?: string }).title ||
              album.id;
            const isActive = album.id === activeAlbum.id;
            return (
              <button
                key={album.id}
                onClick={() => onSubChange(album.id)}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 若正在瀏覽某個子相簿，顯示返回按鈕 */}
      {activeSubAlbum && (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveSubAlbumId(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" />
            返回 {activeAlbum.location || activeAlbum.id} 總覽
          </button>
          <span className="text-slate-500">/</span>
          <span className="text-amber-400 font-medium">{activeSubAlbum.title}</span>
          <span className="text-xs text-slate-400">
            ({activeSubAlbum.photos.length} 張)
          </span>
        </div>
      )}

      {/* 主層照片區（若未點進子相簿且有主圖，例如 2026 江南深秋行旅.png） */}
      {!activeSubAlbum && activeAlbum.photos && activeAlbum.photos.length > 0 && (
        <div
          className={
            subAlbums.length > 0
              ? 'max-w-4xl mx-auto'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
          }
        >
          {activeAlbum.photos.map((photo, idx) => (
            <button
              key={photo.id}
              onClick={() => setLightboxIndex(idx)}
              className="group block w-full text-left rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition"
            >
              <img
                src={assetPath(photo.src)}
                alt={photo.caption || photo.filename}
                className={
                  subAlbums.length > 0
                    ? 'w-full max-h-[540px] object-contain bg-slate-950'
                    : 'w-full h-64 object-cover group-hover:scale-105 transition duration-300'
                }
                loading="lazy"
              />
              <div className="px-3 py-2 text-sm text-slate-300 truncate">
                {photo.caption || photo.filename}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 子相簿卡片區（例如：上海 / 寧波 / 杭州與紹興 / 蘇州） */}
      {!activeSubAlbum && subAlbums.length > 0 && (
        <div className="space-y-4 pt-2">
          <h3 className="text-lg font-semibold text-amber-400 flex items-center gap-2">
            <FolderOpen className="w-5 h-5" />
            行程分區相簿 ({subAlbums.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {subAlbums.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setActiveSubAlbumId(sub.id)}
                className="group text-left rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/60 transition"
              >
                <div className="relative h-44 bg-slate-950 overflow-hidden">
                  <img
                    src={assetPath(sub.cover)}
                    alt={sub.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    loading="lazy"
                  />
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 text-xs rounded-full bg-black/75 text-slate-200">
                    {sub.photoCount || sub.photos.length} 張
                  </span>
                </div>
                <div className="p-3">
                  <div className="font-medium text-slate-100 group-hover:text-amber-300 transition line-clamp-1">
                    {sub.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 子相簿內的照片牆 */}
      {activeSubAlbum && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeSubAlbum.photos.map((photo, idx) => (
            <button
              key={photo.id}
              onClick={() => setLightboxIndex(idx)}
              className="group block w-full text-left rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition"
            >
              <img
                src={assetPath(photo.src)}
                alt={photo.caption || photo.filename}
                className="w-full h-64 object-cover group-hover:scale-105 transition duration-300"
                loading="lazy"
              />
              <div className="px-3 py-2 text-sm text-slate-300 truncate">
                {photo.caption || photo.filename}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 燈箱檢視 */}
      {lightboxIndex !== null && displayedPhotos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 text-white hover:bg-slate-700"
            aria-label="關閉"
          >
            <X className="w-6 h-6" />
          </button>

          {displayedPhotos.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + displayedPhotos.length) %
                      displayedPhotos.length
                  );
                }}
                className="absolute left-4 p-2 rounded-full bg-slate-800/80 text-white hover:bg-slate-700"
                aria-label="上一張"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex + 1) % displayedPhotos.length
                  );
                }}
                className="absolute right-4 p-2 rounded-full bg-slate-800/80 text-white hover:bg-slate-700"
                aria-label="下一張"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl max-h-[85vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={assetPath(displayedPhotos[lightboxIndex].src)}
              alt={
                displayedPhotos[lightboxIndex].caption ||
                displayedPhotos[lightboxIndex].filename
              }
              className="max-h-[75vh] max-w-full object-contain rounded-lg"
            />
            <div className="text-sm text-slate-300">
              {displayedPhotos[lightboxIndex].caption ||
                displayedPhotos[lightboxIndex].filename}{' '}
              <span className="text-slate-500">
                ({lightboxIndex + 1} / {displayedPhotos.length})
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
