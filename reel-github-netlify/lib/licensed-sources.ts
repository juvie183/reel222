import 'server-only';
import config from '@/config/licensed-sources.json';
import { selectSources, type Target } from './source-validation';
export const getLicensedSources = (target: Target) => selectSources(config, target);
