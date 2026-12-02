/**
 * Creations · Camera · Photo preview · Photo viewer — features/creations/*, features/camera/*.
 * CameraX / PhotoPicker / share sheet are simulated; captures use the design team's sample photos.
 */
import { useState } from 'react';
import { AppTopBar, Polaroid, RoundIcon, ScrollScreen, Tabs, TabTitleBar, formatDate } from '../components/Screen';
import { Button, DifficultyBadge, ModelArt } from '../components/Primitives';
import { Dialog, ScreenCoach, StateView } from '../components/Overlays';
import { Icon } from '../components/Icon';
import { modelById, pastelFor } from '../data/content';
import { useBackHandler, useStore, type Photo } from '../data/store';
import { S } from '../data/strings';
import { useOpenDiscover, useOpenModel } from './flows';

const sampleFor = (modelId: string) => (modelId.startsWith('kirigami') ? 'assets/photos/crystal_user.jpg' : 'assets/photos/cat_user.jpg');

/* ═════════════ Creations (tab 4) ═════════════ */
export function CreationsScreen() {
  const st = useStore();
  const { player } = st.s;
  const [tab, setTab] = useState<'photos' | 'favs'>(st.route.params?.tab === 'favs' ? 'favs' : 'photos');
  const [elevated, setElevated] = useState(false);
  const openDiscover = useOpenDiscover();
  const openModel = useOpenModel();
  const favModels = player.favourites.map(modelById).filter(Boolean);
  const empty = st.s.review.screen === 'empty';
  const photos = empty ? [] : player.photos;
  const favs = empty ? [] : favModels;

  const removeFav = (id: string) => {
    st.toggleFav(id);
    st.toast(S.creations_removed, `undo-fav:${id}`);
  };

  return (
    <ScrollScreen onElevated={setElevated} scrollKey="creations">
      <TabTitleBar title={S.creations_title} elevated={elevated} />
      <Tabs value={tab} onChange={setTab} items={[
        { v: 'photos', label: S.creations_tab_photos, count: photos.length },
        { v: 'favs', label: S.creations_tab_favourites, count: favs.length },
      ]} />
      <div className="screen__pad" style={{ paddingTop: 16 }}>
        {tab === 'photos' ? (
          photos.length === 0 ? (
            <StateView art="assets/ui/empty_creations.webp" title={S.creations_empty_photos_t} body={S.creations_empty_photos_b}
              icon="play" action={S.creations_start_folding} onAction={() => openDiscover({ catalog: 'origami' })} />
          ) : (
            <div className="photo-grid">
              {photos.map((p, i) => (
                <Polaroid key={p.id} src={p.src} caption={p.modelName} date={formatDate(p.createdAt)} rotate={i % 2 ? 1.5 : -1.5}
                  onClick={() => st.navigate({ name: 'photo', params: { id: p.id } })} />
              ))}
            </div>
          )
        ) : favs.length === 0 ? (
          <StateView art="assets/ui/empty_favourites.webp" title={S.creations_empty_fav_t} body={S.creations_empty_fav_b}
            icon="compass" action={S.creations_explore_library} onAction={() => openDiscover({ catalog: 'origami' })} />
        ) : (
          <div className="fav-list">
            {favs.map((m) => m && (
              <div key={m.id} className="row-card press fav-row" onClick={() => openModel(m.id)} role="button" tabIndex={0}>
                <span className="row-card__art" style={{ background: pastelFor(m.category, m.categoryId), width: 64, height: 64 }}><ModelArt model={m} /></span>
                <span className="row-card__body">
                  <span className="t-card clamp-1" style={{ display: 'block' }}>{m.name}</span>
                  <span className="model-card__meta t-meta"><DifficultyBadge model={m} />{S.a_n_steps(m.stepCount)}{m.clipCount > 0 && <Icon name="video" size={16} />}</span>
                </span>
                <RoundIcon icon="heartFilled" active label="Remove from favourites" onClick={() => removeFav(m.id)} />
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="home__bottom-spacer" />
    </ScrollScreen>
  );
}

/* ═════════════ Camera ═════════════ */
export function CameraScreen() {
  const st = useStore();
  const id = st.route.params?.id ?? 'origami_3';
  const m = modelById(id);
  const [rationale, setRationale] = useState(!st.s.player.cameraRationaleSeen);
  const [flash, setFlash] = useState(false);
  useBackHandler(rationale, () => { setRationale(false); st.pop(); });
  const shoot = () => {
    setFlash(true);
    setTimeout(() => {
      setFlash(false);
      // adsHost 4.7 — Camera → Preview: inter before navigating.
      st.withInter(() => st.navigate({ name: 'preview', params: { id, src: 'camera' } }, { replace: true }));
    }, 220);
  };
  return (
    <div className="screen camera">
      <AppTopBar title={S.camera_title} onBack={() => st.pop()} transparent />
      <div className="camera__view">
        <div className="camera__frame" data-coach="camera_frame">
          <img src={sampleFor(id)} alt="" className="camera__feed" />
          <span className="camera__corner camera__corner--tl" /><span className="camera__corner camera__corner--tr" />
          <span className="camera__corner camera__corner--bl" /><span className="camera__corner camera__corner--br" />
          {flash && <span className="camera__flash" />}
        </div>
        <p className="t-support camera__hint">{S.camera_hint}</p>
      </div>
      <div className="camera__bar">
        <Button variant="text" size="md" icon="image" onClick={() => st.navigate({ name: 'preview', params: { id, src: 'gallery' } }, { replace: true })}>{S.camera_use_gallery}</Button>
        <button type="button" className="shutter press" aria-label="Take photo" data-coach="camera_shutter" onClick={shoot}><span /></button>
        <span className="t-meta c-muted" style={{ minWidth: 80, textAlign: 'right' }}>{m?.name}</span>
      </div>
      {!rationale && (
        <ScreenCoach coachKey="camera" steps={[
          { key: 'camera_frame', shape: 'rect', title: 'Frame your model', body: 'Keep it inside the corners — the photo is cropped square.' },
          { key: 'camera_shutter', shape: 'circle', title: 'Snap it', body: 'Tap the shutter, then save it to Creations.' },
        ]} />
      )}
      {rationale && (
        <Dialog onDismiss={() => { setRationale(false); st.pop(); }} label={S.camera_rationale_title} closeButton={false}>
          <span className="dialog__art" style={{ background: 'var(--c-hero)', width: 88, height: 88 }}><Icon name="camera" size={40} style={{ color: 'var(--c-primary-strong)' }} /></span>
          <h2 className="dialog__title t-screen">{S.camera_rationale_title}</h2>
          <p className="dialog__body t-body">{S.camera_rationale_body}</p>
          <div className="dialog__actions">
            <Button full onClick={() => { setRationale(false); st.setPlayer({ cameraRationaleSeen: true }); st.toast('System permission dialog would appear here'); }}>{S.camera_rationale_ok}</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/* ═════════════ Photo preview ═════════════ */
export function PhotoPreviewScreen() {
  const st = useStore();
  const id = st.route.params?.id ?? 'origami_3';
  const m = modelById(id);
  const src = sampleFor(id);
  const save = () => {
    const photo: Photo = { id: `p${Date.now()}`, modelId: id, modelName: m?.name ?? '', src, createdAt: Date.now() };
    st.updatePlayer((p) => ({ photos: [photo, ...p.photos] }));
    st.tab('creations');
  };
  return (
    <div className="screen preview">
      <AppTopBar title={S.preview_title} onBack={() => st.pop()} />
      <div className="preview__stage">
        <div className="preview__frame">
          <span className="preview__tape" aria-hidden />
          <Polaroid src={src} caption={m?.name} date={formatDate(Date.now())} rotate={-1.5} size="min(84%, 340px)" />
        </div>
      </div>
      <div className="preview__actions screen__pad">
        <div style={{ display: 'flex', gap: 12 }}>
          <Button variant="secondary" size="md" icon="refresh" full onClick={() => st.navigate({ name: 'camera', params: { id } }, { replace: true })}>{S.preview_retake}</Button>
          <Button variant="secondary" size="md" icon="share" full onClick={() => st.toast(`Share: "I folded ${m?.name} with Origami Lab!"`)}>{S.preview_share}</Button>
        </div>
        <Button full icon="check" onClick={save}>{S.preview_save}</Button>
      </div>
    </div>
  );
}

/* ═════════════ Photo viewer ═════════════ */
export function PhotoViewerScreen() {
  const st = useStore();
  const p = st.s.player.photos.find((x) => x.id === st.route.params?.id);
  const [del, setDel] = useState(false);
  useBackHandler(del, () => setDel(false));
  if (!p) {
    return <div className="screen"><AppTopBar /><StateView art="assets/ui/empty_creations.webp" title="This photo is no longer available" body="" /></div>;
  }
  return (
    <div className="screen photo-viewer">
      <AppTopBar onBack={() => st.pop()} transparent trailing={<>
        <RoundIcon icon="share" label="Share photo" onClick={() => st.toast(`Share: "I folded ${p.modelName} with Origami Lab!"`)} />
        <RoundIcon icon="trash" label="Delete photo" onClick={() => setDel(true)} />
      </>} />
      <div className="preview__stage">
        <Polaroid src={p.src} caption={p.modelName} date={formatDate(p.createdAt)} size="min(88%, 360px)" />
      </div>
      {del && (
        <Dialog onDismiss={() => setDel(false)} label={S.photo_delete_title} closeButton={false}>
          <span className="dialog__art" style={{ background: 'var(--c-error-container)', width: 88, height: 88 }}><Icon name="trash" size={36} style={{ color: 'var(--c-error)' }} /></span>
          <h2 className="dialog__title t-screen">{S.photo_delete_title}</h2>
          <p className="dialog__body t-body">{S.photo_delete_body}</p>
          <div className="dialog__actions">
            <Button full className="btn--danger" icon="trash" onClick={() => { st.updatePlayer((pl) => ({ photos: pl.photos.filter((x) => x.id !== p.id) })); setDel(false); st.pop(); st.toast(S.photo_deleted); }}>{S.photo_delete}</Button>
            <Button full variant="text" size="md" onClick={() => setDel(false)}>{S.cancel}</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
