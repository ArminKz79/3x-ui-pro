import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, Input, InputNumber, Select, Switch, Tabs } from 'antd';
import {
  DeleteOutlined,
  FileTextOutlined,
  NodeIndexOutlined,
  PartitionOutlined,
  PlusOutlined,
  ScissorOutlined,
  SendOutlined,
  SettingOutlined,
  StopOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import type { AllSetting } from '@/models/setting';
import { onNumber } from '@/utils/onNumber';
import { SettingListItem } from '@/components/ui';
import { GoRegexInput, selectTagRender } from '@/components/form';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { catTabLabel } from './catTabLabel';
import { sanitizePath, normalizePath } from './uriPath';
import { remoteSourceBadge } from './subscriptionShared';
import './SubscriptionFormatsTab.css';

interface SubscriptionFormatsTabProps {
  allSetting: AllSetting;
  updateSetting: (patch: Partial<AllSetting>) => void;
}

const DEFAULT_FRAGMENT = {
  packets: 'tlshello',
  length: '100-200',
  interval: '10-20',
  maxSplit: '300-400',
};

type NoiseItem = { type: string; packet: string; delay: string; applyTo: string };

const DEFAULT_NOISES: NoiseItem[] = [
  { type: 'rand', packet: '10-20', delay: '10-16', applyTo: 'ip' },
];

const DEFAULT_MUX = {
  enabled: true,
  concurrency: 8,
  xudpConcurrency: 16,
  xudpProxyUDP443: 'reject',
};

type SubJsonRule = { type: string; outboundTag: string; domain?: string[]; ip?: string[] };

const DEFAULT_DIRECT_RULES: SubJsonRule[] = [
  { type: 'field', outboundTag: 'direct', domain: ['geosite:category-ir'] },
  { type: 'field', outboundTag: 'direct', ip: ['geoip:private', 'geoip:ir'] },
];
const DEFAULT_BLOCK_RULES: SubJsonRule[] = [
  { type: 'field', outboundTag: 'block', domain: ['geosite:category-ads-all'] },
];
const BLOCK_IP_RULE: SubJsonRule = { type: 'field', outboundTag: 'block', ip: [] };

const directIPsOptions = [
  { label: 'Private IP', value: 'geoip:private' },
  { label: '🇮🇷 Iran', value: 'geoip:ir' },
  { label: '🇨🇳 China', value: 'geoip:cn' },
  { label: '🇷🇺 Russia', value: 'geoip:ru' },
  { label: '🇻🇳 Vietnam', value: 'geoip:vn' },
  { label: '🇪🇸 Spain', value: 'geoip:es' },
  { label: '🇮🇩 Indonesia', value: 'geoip:id' },
  { label: '🇺🇦 Ukraine', value: 'geoip:ua' },
  { label: '🇹🇷 Türkiye', value: 'geoip:tr' },
  { label: '🇧🇷 Brazil', value: 'geoip:br' },
];
const directDomainsOptions = [
  { label: 'Private DNS', value: 'geosite:private' },
  { label: '🇮🇷 Iran', value: 'geosite:category-ir' },
  { label: '🇨🇳 China', value: 'geosite:cn' },
  { label: '🇷🇺 Russia', value: 'geosite:category-ru' },
  { label: 'Apple', value: 'geosite:apple' },
  { label: 'Meta', value: 'geosite:meta' },
  { label: 'Google', value: 'geosite:google' },
];
const blockDomainsOptions = [
  { label: 'Ads All', value: 'geosite:category-ads-all' },
  { label: 'Adult +18', value: 'geosite:category-porn' },
];

function readJson<T>(raw: string, fallback: T): T {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readRules(raw: string): SubJsonRule[] {
  const parsed = readJson<unknown>(raw, null);
  return Array.isArray(parsed) ? (parsed as SubJsonRule[]) : [];
}

export default function SubscriptionFormatsTab({
  allSetting,
  updateSetting,
}: SubscriptionFormatsTabProps) {
  const { t } = useTranslation();
  const { isMobile } = useMediaQuery();

  const fragmentEnabled = allSetting.subJsonFragment !== '';
  const noisesEnabled = allSetting.subJsonNoises !== '';
  const muxEnabled = allSetting.subJsonMux !== '';

  const fragmentObj = useMemo(
    () =>
      fragmentEnabled
        ? readJson<typeof DEFAULT_FRAGMENT>(allSetting.subJsonFragment, DEFAULT_FRAGMENT)
        : DEFAULT_FRAGMENT,
    [allSetting.subJsonFragment, fragmentEnabled],
  );

  function setFragmentEnabled(v: boolean) {
    updateSetting({ subJsonFragment: v ? JSON.stringify(DEFAULT_FRAGMENT) : '' });
  }

  function setFragmentField<K extends keyof typeof DEFAULT_FRAGMENT>(key: K, value: string) {
    // An empty value would emit an invalid fragment block, so ignore it.
    if (value === '') return;
    updateSetting({ subJsonFragment: JSON.stringify({ ...fragmentObj, [key]: value }) });
  }

  const noisesArray = useMemo(
    () => (noisesEnabled ? readJson<NoiseItem[]>(allSetting.subJsonNoises, DEFAULT_NOISES) : []),
    [allSetting.subJsonNoises, noisesEnabled],
  );

  function setNoisesEnabled(v: boolean) {
    updateSetting({ subJsonNoises: v ? JSON.stringify(DEFAULT_NOISES) : '' });
  }

  function writeNoises(next: NoiseItem[]) {
    if (noisesEnabled) updateSetting({ subJsonNoises: JSON.stringify(next) });
  }

  function addNoise() {
    writeNoises([...noisesArray, { ...DEFAULT_NOISES[0] }]);
  }

  function removeNoise(index: number) {
    writeNoises(noisesArray.filter((_, i) => i !== index));
  }

  function updateNoiseField(index: number, field: keyof NoiseItem, value: string) {
    const next = [...noisesArray];
    next[index] = { ...next[index], [field]: value };
    writeNoises(next);
  }

  const muxObj = useMemo(
    () =>
      muxEnabled ? readJson<typeof DEFAULT_MUX>(allSetting.subJsonMux, DEFAULT_MUX) : DEFAULT_MUX,
    [allSetting.subJsonMux, muxEnabled],
  );

  function setMuxEnabled(v: boolean) {
    updateSetting({ subJsonMux: v ? JSON.stringify(DEFAULT_MUX) : '' });
  }

  function setMuxField<K extends keyof typeof DEFAULT_MUX>(key: K, value: (typeof DEFAULT_MUX)[K]) {
    const next = { ...muxObj, [key]: value };
    updateSetting({ subJsonMux: JSON.stringify(next) });
  }

  const ruleArray = useMemo(() => readRules(allSetting.subJsonRules), [allSetting.subJsonRules]);
  const directEnabled = ruleArray.some((r) => r.outboundTag === 'direct');
  const blockEnabled = ruleArray.some((r) => r.outboundTag === 'block');

  const ruleValues = (tag: string, key: 'ip' | 'domain') =>
    ruleArray.find((r) => r.outboundTag === tag && r[key])?.[key] ?? [];

  function writeRules(rules: SubJsonRule[]) {
    updateSetting({ subJsonRules: rules.length > 0 ? JSON.stringify(rules) : '' });
  }

  function setTagEnabled(tag: string, defaults: SubJsonRule[], enabled: boolean) {
    const rest = ruleArray.filter((r) => r.outboundTag !== tag);
    if (!enabled) {
      // Turning off the last managed tag also drops foreign-tag leftovers so
      // the panel still has a path back to an empty subJsonRules.
      const hasManaged = rest.some((r) => r.outboundTag === 'direct' || r.outboundTag === 'block');
      writeRules(hasManaged ? rest : []);
      return;
    }
    // Prepend block defaults so ads match before direct; never re-sort the rest.
    writeRules(tag === 'block' ? [...defaults, ...rest] : [...rest, ...defaults]);
  }

  function setRuleValues(
    tag: string,
    key: 'ip' | 'domain',
    template: SubJsonRule,
    value: string[],
  ) {
    let rules = [...ruleArray];
    if (value.length === 0) {
      rules = rules.filter((r) => !(r.outboundTag === tag && r[key]));
    } else {
      let index = rules.findIndex((r) => r.outboundTag === tag && r[key]);
      if (index === -1) {
        rules.push({ ...template });
        index = rules.length - 1;
      }
      rules[index] = { ...rules[index], [key]: [...value] };
    }
    writeRules(rules);
  }

  return (
    <Tabs
      defaultActiveKey="1"
      items={[
        {
          key: '1',
          label: catTabLabel(
            <SettingOutlined aria-hidden />,
            t('pages.settings.panelSettings'),
            isMobile,
          ),
          children: (
            <div className="subscription-format-sections">
              {allSetting.subJsonEnable && (
                <Card
                  size="small"
                  className="subscription-format-card"
                  title={
                    <span className="subscription-format-card-title">
                      <FileTextOutlined aria-hidden />
                      {t('pages.settings.subJsonEnableTitle')}
                    </span>
                  }
                >
                  <SettingListItem
                    paddings="small"
                    title={<>JSON {t('pages.settings.subPath')}</>}
                    description={t('pages.settings.subPathDesc')}
                  >
                    <Input
                      value={allSetting.subJsonPath}
                      placeholder="/json/"
                      onChange={(e) => updateSetting({ subJsonPath: sanitizePath(e.target.value) })}
                      onBlur={() =>
                        updateSetting({ subJsonPath: normalizePath(allSetting.subJsonPath) })
                      }
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={<>JSON {t('pages.settings.subURI')}</>}
                    description={t('pages.settings.subURIDesc')}
                  >
                    <Input
                      value={allSetting.subJsonURI}
                      placeholder="(http|https)://domain[:port]/path/"
                      onChange={(e) => updateSetting({ subJsonURI: e.target.value })}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subJsonAlwaysArray')}
                    description={t('pages.settings.subJsonAlwaysArrayDesc')}
                  >
                    <Switch
                      checked={allSetting.subJsonAlwaysArray}
                      onChange={(value) => updateSetting({ subJsonAlwaysArray: value })}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subJsonAutoDetect')}
                    description={t('pages.settings.subJsonAutoDetectDesc')}
                  >
                    <Switch
                      checked={allSetting.subJsonAutoDetect}
                      onChange={(v) => updateSetting({ subJsonAutoDetect: v })}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subJsonUserAgentRegex')}
                    description={t('pages.settings.subJsonUserAgentRegexDesc')}
                  >
                    <GoRegexInput
                      value={allSetting.subJsonUserAgentRegex}
                      placeholder="(?i)^myclient([ /]|$)"
                      onChange={(value) => updateSetting({ subJsonUserAgentRegex: value })}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subJsonRoutingRules')}
                    badge={remoteSourceBadge(allSetting.subJsonRoutingRules)}
                    description={t('pages.settings.subJsonRoutingRulesDesc')}
                  >
                    <Input.TextArea
                      value={allSetting.subJsonRoutingRules}
                      placeholder="happ://routing/onadd/... , routing JSON, or https://.../DEFAULT.JSON"
                      onChange={(e) => updateSetting({ subJsonRoutingRules: e.target.value })}
                      autoSize={{ minRows: 2, maxRows: 6 }}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subJsonDns')}
                    description={t('pages.settings.subJsonDnsDesc')}
                  >
                    <Input.TextArea
                      value={allSetting.subJsonDns}
                      placeholder='{"servers": ["https://dns.google/dns-query", "tls://1.1.1.1"]}'
                      onChange={(e) => updateSetting({ subJsonDns: e.target.value })}
                      autoSize={{ minRows: 2, maxRows: 6 }}
                    />
                  </SettingListItem>
                </Card>
              )}
              {allSetting.subClashEnable && (
                <Card
                  size="small"
                  className="subscription-format-card"
                  title={
                    <span className="subscription-format-card-title">
                      <NodeIndexOutlined aria-hidden />
                      {t('pages.settings.subClashEnableTitle')}
                    </span>
                  }
                >
                  <SettingListItem
                    paddings="small"
                    title={<>Clash {t('pages.settings.subPath')}</>}
                    description={t('pages.settings.subPathDesc')}
                  >
                    <Input
                      value={allSetting.subClashPath}
                      placeholder="/clash/"
                      onChange={(e) =>
                        updateSetting({ subClashPath: sanitizePath(e.target.value) })
                      }
                      onBlur={() =>
                        updateSetting({ subClashPath: normalizePath(allSetting.subClashPath) })
                      }
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={<>Clash {t('pages.settings.subURI')}</>}
                    description={t('pages.settings.subURIDesc')}
                  >
                    <Input
                      value={allSetting.subClashURI}
                      placeholder="(http|https)://domain[:port]/path/"
                      onChange={(e) => updateSetting({ subClashURI: e.target.value })}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subClashAutoDetect')}
                    description={t('pages.settings.subClashAutoDetectDesc')}
                  >
                    <Switch
                      checked={allSetting.subClashAutoDetect}
                      onChange={(v) => updateSetting({ subClashAutoDetect: v })}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subClashUserAgentRegex')}
                    description={t('pages.settings.subClashUserAgentRegexDesc')}
                  >
                    <GoRegexInput
                      value={allSetting.subClashUserAgentRegex}
                      placeholder="(?i)(clash|mihomo|rabbit-hole)"
                      onChange={(value) => updateSetting({ subClashUserAgentRegex: value })}
                    />
                  </SettingListItem>
                </Card>
              )}
            </div>
          ),
        },
        {
          key: '2',
          label: catTabLabel(
            <ScissorOutlined aria-hidden />,
            t('pages.settings.fragment'),
            isMobile,
          ),
          children: (
            <>
              <SettingListItem
                paddings="small"
                title={t('pages.settings.fragment')}
                description={t('pages.settings.fragmentDesc')}
              >
                <Switch checked={fragmentEnabled} onChange={setFragmentEnabled} />
              </SettingListItem>
              {fragmentEnabled && (
                <div className="format-settings">
                  <SettingListItem paddings="small" title={t('pages.settings.subFormats.packets')}>
                    <Input
                      value={fragmentObj.packets}
                      placeholder="1-1 | 1-3 | tlshello | …"
                      onChange={(e) => setFragmentField('packets', e.target.value)}
                    />
                  </SettingListItem>
                  <SettingListItem paddings="small" title={t('pages.settings.subFormats.length')}>
                    <Input
                      value={fragmentObj.length}
                      placeholder="100-200"
                      onChange={(e) => setFragmentField('length', e.target.value)}
                    />
                  </SettingListItem>
                  <SettingListItem paddings="small" title={t('pages.settings.subFormats.interval')}>
                    <Input
                      value={fragmentObj.interval}
                      placeholder="10-20"
                      onChange={(e) => setFragmentField('interval', e.target.value)}
                    />
                  </SettingListItem>
                  <SettingListItem paddings="small" title={t('pages.settings.subFormats.maxSplit')}>
                    <Input
                      value={fragmentObj.maxSplit}
                      placeholder="300-400"
                      onChange={(e) => setFragmentField('maxSplit', e.target.value)}
                    />
                  </SettingListItem>
                </div>
              )}
            </>
          ),
        },
        {
          key: 'noises',
          label: catTabLabel(
            <ThunderboltOutlined aria-hidden />,
            t('pages.settings.subFormats.noises'),
            isMobile,
          ),
          children: (
            <>
              <SettingListItem
                paddings="small"
                title={t('pages.settings.subFormats.noises')}
                description={t('pages.settings.noisesDesc')}
              >
                <Switch checked={noisesEnabled} onChange={setNoisesEnabled} />
              </SettingListItem>
              {noisesEnabled && (
                <div className="format-settings-list">
                  {noisesArray.map((noise, index) => (
                    <Card
                      key={index}
                      size="small"
                      className="noise-card"
                      title={t('pages.settings.subFormats.noiseItem', { n: index + 1 })}
                      extra={
                        noisesArray.length > 1 ? (
                          <Button
                            size="small"
                            danger
                            icon={<DeleteOutlined aria-hidden />}
                            aria-label={t('delete')}
                            onClick={() => removeNoise(index)}
                          />
                        ) : null
                      }
                      styles={{ body: { padding: 0 } }}
                    >
                      <SettingListItem paddings="small" title={t('pages.settings.subFormats.type')}>
                        <Select
                          value={noise.type}
                          style={{ width: '100%' }}
                          onChange={(v) => updateNoiseField(index, 'type', v)}
                          options={['rand', 'base64', 'str', 'hex'].map((p) => ({
                            value: p,
                            label: p,
                          }))}
                        />
                      </SettingListItem>
                      <SettingListItem
                        paddings="small"
                        title={t('pages.settings.subFormats.packet')}
                      >
                        <Input
                          value={noise.packet}
                          placeholder="5-10"
                          onChange={(e) => updateNoiseField(index, 'packet', e.target.value)}
                        />
                      </SettingListItem>
                      <SettingListItem
                        paddings="small"
                        title={t('pages.settings.subFormats.delayMs')}
                      >
                        <Input
                          value={noise.delay}
                          placeholder="10-20"
                          onChange={(e) => updateNoiseField(index, 'delay', e.target.value)}
                        />
                      </SettingListItem>
                      <SettingListItem
                        paddings="small"
                        title={t('pages.settings.subFormats.applyTo')}
                      >
                        <Select
                          value={noise.applyTo}
                          style={{ width: '100%' }}
                          onChange={(v) => updateNoiseField(index, 'applyTo', v)}
                          options={['ip', 'ipv4', 'ipv6'].map((p) => ({ value: p, label: p }))}
                        />
                      </SettingListItem>
                    </Card>
                  ))}
                  <Button
                    type="dashed"
                    block
                    icon={<PlusOutlined aria-hidden />}
                    onClick={addNoise}
                  >
                    {t('pages.settings.subFormats.addNoise')}
                  </Button>
                </div>
              )}
            </>
          ),
        },
        {
          key: '3',
          label: catTabLabel(<PartitionOutlined aria-hidden />, t('pages.settings.mux'), isMobile),
          children: (
            <>
              <SettingListItem
                paddings="small"
                title={t('pages.settings.mux')}
                description={t('pages.settings.muxDesc')}
              >
                <Switch checked={muxEnabled} onChange={setMuxEnabled} />
              </SettingListItem>
              {muxEnabled && (
                <div className="format-settings">
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subFormats.concurrency')}
                    description={t('pages.settings.subFormats.concurrencyHint')}
                  >
                    <InputNumber
                      value={muxObj.concurrency}
                      min={-1}
                      max={1024}
                      style={{ width: '100%' }}
                      onChange={onNumber((v) => setMuxField('concurrency', v))}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subFormats.xudpConcurrency')}
                  >
                    <InputNumber
                      value={muxObj.xudpConcurrency}
                      min={-1}
                      max={1024}
                      style={{ width: '100%' }}
                      onChange={onNumber((v) => setMuxField('xudpConcurrency', v))}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={t('pages.settings.subFormats.xudpUdp443')}
                  >
                    <Select
                      value={muxObj.xudpProxyUDP443}
                      style={{ width: '100%' }}
                      onChange={(v) => setMuxField('xudpProxyUDP443', v)}
                      options={['reject', 'allow', 'skip'].map((p) => ({ value: p, label: p }))}
                    />
                  </SettingListItem>
                </div>
              )}
            </>
          ),
        },
        {
          key: '4',
          label: catTabLabel(<SendOutlined aria-hidden />, t('pages.settings.direct'), isMobile),
          children: (
            <>
              <SettingListItem
                paddings="small"
                title={t('pages.settings.direct')}
                description={t('pages.settings.directDesc')}
              >
                <Switch
                  checked={directEnabled}
                  onChange={(v) => setTagEnabled('direct', DEFAULT_DIRECT_RULES, v)}
                />
              </SettingListItem>
              {directEnabled && (
                <div className="format-settings">
                  <SettingListItem paddings="small" title={<>{t('pages.settings.direct')} IPs</>}>
                    <Select
                      mode="tags"
                      tagRender={selectTagRender}
                      value={ruleValues('direct', 'ip')}
                      style={{ width: '100%' }}
                      onChange={(v) => setRuleValues('direct', 'ip', DEFAULT_DIRECT_RULES[1], v)}
                      options={directIPsOptions}
                    />
                  </SettingListItem>
                  <SettingListItem
                    paddings="small"
                    title={
                      <>
                        {t('pages.settings.direct')} {t('domainName')}
                      </>
                    }
                  >
                    <Select
                      mode="tags"
                      tagRender={selectTagRender}
                      value={ruleValues('direct', 'domain')}
                      style={{ width: '100%' }}
                      onChange={(v) =>
                        setRuleValues('direct', 'domain', DEFAULT_DIRECT_RULES[0], v)
                      }
                      options={directDomainsOptions}
                    />
                  </SettingListItem>
                </div>
              )}
            </>
          ),
        },
        {
          key: '5',
          label: catTabLabel(<StopOutlined aria-hidden />, t('pages.settings.block'), isMobile),
          children: (
            <>
              <SettingListItem
                paddings="small"
                title={t('pages.settings.block')}
                description={t('pages.settings.blockDesc')}
              >
                <Switch
                  checked={blockEnabled}
                  onChange={(v) => setTagEnabled('block', DEFAULT_BLOCK_RULES, v)}
                />
              </SettingListItem>
              {blockEnabled && (
                <div className="format-settings">
                  <SettingListItem paddings="small" title={t('pages.xray.blockdomains')}>
                    <Select
                      mode="tags"
                      tagRender={selectTagRender}
                      value={ruleValues('block', 'domain')}
                      style={{ width: '100%' }}
                      onChange={(v) => setRuleValues('block', 'domain', DEFAULT_BLOCK_RULES[0], v)}
                      options={blockDomainsOptions}
                    />
                  </SettingListItem>
                  <SettingListItem paddings="small" title={t('pages.xray.blockips')}>
                    <Select
                      mode="tags"
                      tagRender={selectTagRender}
                      value={ruleValues('block', 'ip')}
                      style={{ width: '100%' }}
                      onChange={(v) => setRuleValues('block', 'ip', BLOCK_IP_RULE, v)}
                      options={directIPsOptions}
                    />
                  </SettingListItem>
                </div>
              )}
            </>
          ),
        },
      ]}
    />
  );
}
