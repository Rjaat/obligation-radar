import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  Textfield,
} from '@forge/react';
import { invoke, view } from '@forge/bridge';

const NOT_STATED = 'not stated';

function Field({ label, value }) {
  return (
    <Inline space="space.100">
      <Text size="small">
        <Strong>{label}:</Strong>{' '}
        {value === null || value === undefined || value === '' ? (
          <Text size="small">{NOT_STATED}</Text>
        ) : (
          value
        )}
      </Text>
    </Inline>
  );
}

function urgency(days) {
  if (days === null || days === undefined) return { appearance: 'default', label: 'no date' };
  if (days < 0) return { appearance: 'default', label: 'past' };
  if (days <= 14) return { appearance: 'danger', label: `${days}d` };
  if (days <= 45) return { appearance: 'warning', label: `${days}d` };
  return { appearance: 'success', label: `${days}d` };
}

function ObligationRow({ item }) {
  const badge = urgency(item.daysUntilAction);
  return (
    <Box padding="space.100" xcss={{ borderBottom: '1px solid #DFE1E6' }}>
      <Inline space="space.100" alignBlock="center">
        <Lozenge appearance={badge.appearance}>{badge.label}</Lozenge>
        <Text>{item.summary}</Text>
      </Inline>
      <Box paddingBlockStart="space.050">
        <Field label="Type" value={item.type} />
        <Field label="Due" value={item.dueDate} />
        <Field label="Notice" value={item.noticeDays === null ? null : `${item.noticeDays} days`} />
        <Field label="Act by" value={item.actionDate} />
        <Field label="Counterparty" value={item.counterparty} />
        <Field label="Amount" value={item.amount} />
        <Field label="Page" value={item.pageTitle} />
      </Box>
      {item.sourceQuote ? (
        <Box paddingBlockStart="space.050">
          <Text size="small" color="color.text.subtlest">
            “{item.sourceQuote}”
          </Text>
        </Box>
      ) : null}
    </Box>
  );
}

function PageExtraction({ pageId, onSaved }) {
  const [state, setState] = useState({ status: 'idle' });
  const [result, setResult] = useState(null);

  const run = useCallback(async () => {
    setState({ status: 'running' });
    setResult(null);
    try {
      const response = await invoke('extract', { pageId });
      if (response?.error) {
        setState({ status: 'error', message: response.error });
        return;
      }
      setResult(response);
      setState({ status: 'done' });
      onSaved?.();
    } catch (error) {
      setState({ status: 'error', message: String(error.message ?? error) });
    }
  }, [pageId, onSaved]);

  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Button appearance="primary" onClick={run} isDisabled={state.status === 'running'}>
          Extract obligations
        </Button>
        {state.status === 'running' ? <Spinner size="small" /> : null}
      </Inline>

      {state.status === 'error' ? (
        <SectionMessage appearance="error" title="Extraction failed">
          <Text>{state.message}</Text>
        </SectionMessage>
      ) : null}

      {result ? (
        <Stack space="space.100">
          <Heading size="small">
            {result.obligations.length} obligation{result.obligations.length === 1 ? '' : 's'} found
          </Heading>
          {result.note ? (
            <SectionMessage appearance="info" title="Nothing to extract">
              <Text>{result.note}</Text>
            </SectionMessage>
          ) : null}
          {result.obligations.length === 0 && !result.note ? (
            <SectionMessage appearance="warning" title="No obligations found">
              <Text>
                The model returned no items. That is a valid result for a page with no
                commitments, but check the page text before trusting it.
              </Text>
            </SectionMessage>
          ) : null}
          {result.obligations.map((item, index) => (
            <ObligationRow key={`${item.summary}-${index}`} item={item} />
          ))}
          {result.dropped?.length ? (
            <Text size="small" color="color.text.subtlest">
              {result.dropped.length} item(s) dropped by validation.
            </Text>
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [config, setConfig] = useState({ projectKey: '' });
  const [withinDays, setWithinDays] = useState('90');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    const [listed, cfg] = await Promise.all([invoke('list'), invoke('getConfig')]);
    setData(listed);
    setConfig({ projectKey: cfg?.projectKey ?? '' });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveProject = useCallback(async () => {
    const saved = await invoke('saveConfig', { projectKey: config.projectKey });
    setConfig({ projectKey: saved?.projectKey ?? '' });
    setMessage({ appearance: 'success', text: 'Project saved.' });
  }, [config.projectKey]);

  const createReminders = useCallback(async () => {
    setBusy(true);
    setMessage(null);
    try {
      const response = await invoke('createReminders', {
        withinDays: Number(withinDays) || 90,
        projectKey: config.projectKey || undefined,
      });
      if (response?.error) {
        setMessage({ appearance: 'error', text: response.error });
      } else {
        const created = response.created?.length ?? 0;
        const failed = response.failed?.length ?? 0;
        setMessage({
          appearance: failed ? 'warning' : 'success',
          text: `${created} issue(s) created${failed ? `, ${failed} failed` : ''}.`,
        });
      }
    } catch (error) {
      setMessage({ appearance: 'error', text: String(error.message ?? error) });
    } finally {
      setBusy(false);
    }
  }, [config.projectKey, withinDays]);

  const obligations = data?.obligations ?? [];
  const dueSoon = useMemo(
    () => obligations.filter((item) => item.daysUntilAction !== null && item.daysUntilAction >= 0 && item.daysUntilAction <= 90),
    [obligations],
  );

  if (!data) return <Spinner label="Loading" />;

  return (
    <Stack space="space.200">
      <Heading size="medium">Obligation Radar</Heading>
      <Text>
        Contract obligations extracted from Confluence pages. Fields the contract does not
        state are shown as “{NOT_STATED}” rather than guessed.
      </Text>

      <Inline space="space.100" alignBlock="end">
        <Textfield
          label="Jira project key"
          value={config.projectKey}
          onChange={(value) => setConfig({ projectKey: value })}
          placeholder="LEGAL"
        />
        <Button onClick={saveProject}>Save</Button>
      </Inline>

      <Inline space="space.100" alignBlock="end">
        <Textfield
          label="Window (days)"
          value={withinDays}
          onChange={setWithinDays}
        />
        <Button appearance="primary" onClick={createReminders} isDisabled={busy || !config.projectKey}>
          Create reminders
        </Button>
        {busy ? <Spinner size="small" /> : null}
      </Inline>

      {message ? (
        <SectionMessage appearance={message.appearance} title="Reminders">
          <Text>{message.text}</Text>
        </SectionMessage>
      ) : null}

      <Heading size="small">
        {obligations.length} obligations across {data.pages?.length ?? 0} pages
        {dueSoon.length ? ` · ${dueSoon.length} due within 90 days` : ''}
      </Heading>

      {obligations.length === 0 ? (
        <SectionMessage appearance="info" title="No pages extracted yet">
          <Text>
            Open a contract page and use “Extract obligations” in the page menu.
          </Text>
        </SectionMessage>
      ) : (
        obligations.map((item, index) => (
          <ObligationRow key={`${item.pageId}-${item.summary}-${index}`} item={item} />
        ))
      )}
    </Stack>
  );
}

const App = () => {
  const [mode, setMode] = useState('loading');
  const [pageId, setPageId] = useState(null);

  useEffect(() => {
    view.getContext().then((context) => {
      const id = context?.extension?.content?.id;
      if (id) {
        setPageId(String(id));
        setMode('page');
      } else {
        setMode('dashboard');
      }
    });
  }, []);

  if (mode === 'loading') return <Spinner label="Loading" />;
  if (mode === 'page') return <PageExtraction pageId={pageId} />;
  return <Dashboard />;
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
