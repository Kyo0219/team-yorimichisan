import west from './west.json' with { type: 'json' }
import east from './east.json' with { type: 'json' }
import tozai from './tozai.json' with { type: 'json' }
import yamanoteEast from './yamanote-east.json' with { type: 'json' }
import yamanoteWest from './yamanote-west.json' with { type: 'json' }
import chuo from './chuo.json' with { type: 'json' }
import jrConnections from './jr-connections.json' with { type: 'json' }
import ginza from './ginza.json' with { type: 'json' }
import marunouchi from './marunouchi.json' with { type: 'json' }
import hanzomon from './hanzomon.json' with { type: 'json' }
import hibiya from './hibiya.json' with { type: 'json' }
import fukutoshin from './fukutoshin.json' with { type: 'json' }
import metroCentral from './metro-central.json' with { type: 'json' }
import toyoko from './toyoko.json' with { type: 'json' }
import student from './student.json' with { type: 'json' }
import suburbs from './suburbs.json' with { type: 'json' }
import tamaKanagawa from './tama-kanagawa.json' with { type: 'json' }
import cityHubs from './city-hubs.json' with { type: 'json' }
import cityExpansion from './city-expansion.json' with { type: 'json' }
import photos from './photos.json' with { type: 'json' }
import photosJr from './photos-jr.json' with { type: 'json' }
import photosConnections from './photos-connections.json' with { type: 'json' }
import photosMetro from './photos-metro.json' with { type: 'json' }
import photosTown from './photos-town.json' with { type: 'json' }
import photosHubs from './photos-hubs.json' with { type: 'json' }
import photosRail from './photos-rail.json' with { type: 'json' }
import photosScene from './photos-scene.json' with { type: 'json' }
import photosRemote from './photos-remote.json' with { type: 'json' }
import type { ReviewedSpot, Spot } from '../types'

// 路線をまたいで使うスポットも、同じ駅 ID で一度だけ登録します。
export const spots = [
  ...west, ...east, ...tozai, ...yamanoteEast, ...yamanoteWest, ...chuo,
  ...jrConnections, ...ginza, ...marunouchi, ...hanzomon, ...hibiya,
  ...fukutoshin, ...metroCentral, ...toyoko, ...student, ...suburbs, ...tamaKanagawa, ...cityHubs, ...cityExpansion,
] as ReviewedSpot[]
// 写真は public/photos のローカル画像（file）か、出典・ライセンスを確認した外部画像URL（imageUrl）のどちらか。
// 外部URLは、バイナリをpushできない経路でも写真付きスポットを追加できるようにするためのもの。
export type Photo = {
  file?: string
  imageUrl?: string
  stationId: string
  spotId?: string
  title: string
  author: string
  sourceUrl: string
  license: string
  licenseUrl: string
  note: string
}

export const allPhotos: Photo[] = [
  ...photos, ...photosJr, ...photosConnections, ...photosMetro, ...photosTown, ...photosHubs, ...photosRail, ...photosScene, ...photosRemote,
]

const spotPhotos = new Map<string, Photo>()
const stationPhotos = new Map<string, Photo>()
for (const photo of allPhotos) {
  if (photo.spotId) spotPhotos.set(photo.spotId, photo)
  else stationPhotos.set(photo.stationId, photo)
}

export function photoFor(spot: Spot) {
  // 別の施設にひも付いた写真は同じ駅でも使わない。
  return spotPhotos.get(spot.id) ?? stationPhotos.get(spot.stationId)
}

export function photoPath(photo: Photo | string) {
  if (typeof photo === 'string') return `${import.meta.env.BASE_URL}photos/${photo}`
  return photo.imageUrl ?? `${import.meta.env.BASE_URL}photos/${photo.file}`
}
