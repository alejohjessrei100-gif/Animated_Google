import React from 'react';
import {Composition} from 'remotion';
import {CharacterSheet, CastSheet, EnvSheet} from './Sheet';
import * as C from './cast';
import {Katana, Bow, Tray, Letter} from './rig';
import {Main, TOTAL} from './Main';
const K = (x: number, y: number, o: any = {}) => <Katana x={x} y={y} {...o} />;
const cs = (id: string, comp: React.FC) => <Composition key={id} id={id} width={1920} height={1080} fps={30} durationInFrames={1} component={comp} />;
export const Root: React.FC = () => (
  <>
    <Composition id="Main" width={1080} height={1920} fps={30} durationInFrames={TOTAL} component={Main} />
    <Composition id="Preview30s" width={1080} height={1920} fps={30} durationInFrames={900} component={Main} />
    {cs('SheetHero', () => <CharacterSheet title="You — the samurai's son" role="signature: red headband + sword with a red cord + gold tooth" baby={C.HERO_BABY} vers={[
      {label: 'KID (12)', look: C.HERO_KID, views: [{yaw: 0, hand: 'grip', item: K(262, 436, {rot: 8, len: 170, broken: true})}, {yaw: 0.55, expr: 'determined', hand: 'grip', item: K(250, 436, {rot: 8, len: 170, broken: true})}, {yaw: 1, hand: 'grip', item: K(238, 436, {rot: 8, len: 170, broken: true})}]},
      {label: 'ADULT BLACKSMITH (burned, bandaged hands)', look: C.HERO, views: [{yaw: 0, hand: 'grip', item: K(302, 440, {rot: 6, len: 340})}, {yaw: 0.55, expr: 'determined', hand: 'grip', item: K(286, 440, {rot: 6, len: 340})}, {yaw: 1, hand: 'grip', item: K(250, 440, {rot: 6, len: 340})}]}]} />)}
    {cs('SheetDaigo', () => <CharacterSheet title="Daigo — your half-brother" role="signature: purple + a sword with two gold rings (he taps it twice)" vers={[
      {label: 'KID (7)', look: C.DAIGO_KID, views: [{yaw: 0, expr: 'happy', hand: 'grip', item: K(262, 436, {rot: 8, len: 160, wrap: '#E5B93A'})}, {yaw: 0.55, expr: 'angry', hand: 'grip', item: K(250, 436, {rot: 8, len: 160, wrap: '#E5B93A'})}, {yaw: 1, hand: 'grip', item: K(238, 436, {rot: 8, len: 160, wrap: '#E5B93A'})}]},
      {label: 'ADULT LORD', look: C.DAIGO, views: [{yaw: 0, expr: 'determined', hand: 'grip', item: K(302, 470, {rot: 4, len: 330, scabbard: true, rings: true, wrap: '#5B3A8C'})}, {yaw: 0.55, expr: 'angry', hand: 'grip', item: K(286, 470, {rot: 4, len: 330, scabbard: true, rings: true, wrap: '#5B3A8C'})}, {yaw: 1, hand: 'grip', item: K(250, 470, {rot: 4, len: 330, scabbard: true, rings: true, wrap: '#5B3A8C'})}]}]} />)}
    {cs('SheetFather', () => <CharacterSheet title="Father — the lord" role="signature: gold obi + grey beard + a silver katana" vers={[
      {label: 'THE LORD', look: C.FATHER, views: [{yaw: 0, hand: 'grip', item: K(302, 440, {rot: 4, len: 340, wrap: '#E5B93A'})}, {yaw: 0.55, expr: 'determined', hand: 'grip', item: K(286, 440, {rot: 4, len: 340, wrap: '#E5B93A'})}, {yaw: 1, hand: 'grip', item: K(250, 440, {rot: 4, len: 340, wrap: '#E5B93A'})}]},
      {label: 'THE SNAP (blade breaks at 26 s)', look: C.FATHER, views: [{yaw: 0, expr: 'angry', hand: 'grip', item: K(302, 440, {rot: 4, len: 340, wrap: '#E5B93A'})}, {yaw: 0.55, expr: 'shocked', hand: 'grip', item: K(286, 440, {rot: 4, len: 340, wrap: '#E5B93A', broken: true})}, {yaw: 1, expr: 'sad', hand: 'open', item: K(250, 440, {rot: 4, len: 340, wrap: '#E5B93A', broken: true})}]}]} />)}
    {cs('SheetMom', () => <CharacterSheet title="Mom — the maid" role="signature: teal kimono + white apron + a tray" vers={[
      {label: 'THE MAID', look: C.MOM, views: [{yaw: 0, expr: 'happy', hand: 'open', item: <Tray x={302} y={470} scale={1.1} />}, {yaw: 0.55, expr: 'neutral', hand: 'open', item: <Tray x={286} y={470} scale={1.1} />}, {yaw: 1, hand: 'open', item: <Tray x={250} y={470} scale={1.1} />}]},
      {label: 'POSES', look: C.MOM, views: [{yaw: 0, expr: 'sad', hand: 'open'}, {yaw: 0.55, expr: 'happy', hand: 'fist'}, {yaw: 1, expr: 'neutral', hand: 'open'}]}]} />)}
    {cs('SheetCast', () => <CastSheet title="Supporting cast" role="raiders · bandits · courier · archers" cols={[
      {look: C.RAIDER, label: 'RAIDER (x4)', item: K(302, 470, {rot: 6, len: 330, wrap: '#8A2A2A'}), hand: 'grip'},
      {look: C.BANDIT, label: 'BANDIT (x6)', item: K(302, 470, {rot: 6, len: 300, wrap: '#C9893A'}), hand: 'grip'},
      {look: C.BANDIT_BARE, label: 'BANDIT — NO PANTS', hand: 'fist'},
      {look: C.COURIER, label: 'COURIER', item: <Letter x={302} y={470} scale={1.1} />, hand: 'grip'},
      {look: C.ARCHER, label: 'ARCHER (x4)', item: <Bow x={316} y={470} scale={1.2} />, hand: 'grip'}]} />)}
    {cs('EnvHall', () => <EnvSheet kind="hall" title="The lord's hall" role="prologue: the dinner, the screen, the sword rack" />)}
    {cs('EnvGate', () => <EnvSheet kind="gate" title="The castle gate and road" role="the raid, the duel, the end" />)}
    {cs('EnvForge', () => <EnvSheet kind="forge" title="The smithy" role="the reforging, the bandits, the letter" />)}
  </>
);
