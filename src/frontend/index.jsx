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
  Text,
  Textfield,
} from '@forge/react';
import { invoke, view } from '@forge/bridge';

const NOT_STATED = 'not stated';

function Field({ label, value }) {
  const shown =
    value === null || value === undefined || value === ''
      ? NOT_STATED
      : String(value);
  return (
    <Inline space="space.050">
      <Text size="small" weight="bold">{label}:</Text>
      <Text size="small">{shown}</Text>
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
    <Box padding="space.100">
      <Inline space="space.100" alignBlock="center">
        <Lozenge appearance={badge.appearance}>{badge.label}</Lozenge>
        <Text>{item.summary}</Text>
      </Inline>
      <Box paddingBlockStart="space.050">
        <Field label="Type" value={item.type} />
        <Field label="Due" value={item.dueDate} />
        <Field
          label="Notice"
          value={item.noticeDays === null || item.noticeDays === undefined ? null : `${item.noticeDays} days`}
        />
        <Field label="Act by" value={item.actionDate} />
        <Field label="Counterparty" value={item.counterparty} />
        <Field label="Amount" value={item.amount} />
        <Field label="Page" value={item.pageTitle} />
      </Box>
      {item.sourceQuote ? (
        <Box paddingBlockStart="space.050">
          <Text size="small">“{item.sourceQuote}”</Text>
        </Box>
      ) : null}
    </Box>
  );
}

function PageExtraction({ pageId, onSaved }) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const run = useCallback(async () => {
    setStatus('running');
    setError(null);
    setResult(null);
    try {
      const response = await invoke('extract', { pageId });
      if (response?.error) {
        setError(response.error);
        setStatus('error');
        return;
      }
      setResult(response);
      setStatus('done');
      if (onSaved) onSaved();
    } catch (err) {
      setError(String(err?.message ?? err));
      setStatus('error');
    }
  }, [pageId, onSaved]);

  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Button appearance="primary" onClick={run} isDisabled={status === 'running'}>
          Extract obligations
        </Button>
        {status === 'running' ? <Spinner size="small" /> : null}
      </Inline>

      {status === 'error' ? (
        <SectionMessage appearance="error" title="Extraction failed">
          <Text>{error}</Text>
        </SectionMessage>
      ) : null}

      {result ? (
        <Stack space="space.100">
          <Heading size="small">
            {result.obligations.length} obligation
            {result.obligations.length === 1 ? '' : 's'} found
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

          {result.dropped && result.dropped.length ? (
            <Text size="small">
              {result.dropped.length} item(s) dropped by validation
              {result.dropped.some((d) => d.reason)
                ? ` (${result.dropped.map((d) => d.reason).join('; ')})`
                : '.'}
            </Text>
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [projectKey, setProjectKey] = useState('');
  const [withinDays, setWithinDays] = useState('90');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [models, setModels] = useState(null);
  const [projects, setProjects] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      // Belt and braces: if the backend never answers, show the error instead
      // of an endless spinner.
      const response = await Promise.race([
        Promise.all([invoke('list'), invoke('getConfig')]),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Backend did not respond in 30s.')), 30000),
        ),
      ]);
      const [listed, cfg] = response;
      setData(listed);
      setProjectKey(cfg?.projectKey ?? '');
    } catch (err) {
      setLoadError(String(err?.message ?? err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveProject = useCallback(async () => {
    const saved = await invoke('saveConfig', { projectKey });
    setProjectKey(saved?.projectKey ?? '');
    setMessage({ appearance: 'success', text: 'Project saved.' });
  }, [projectKey]);

  const createReminders = useCallback(async () => {
    setBusy(true);
    setMessage(null);
    try {
      const response = await invoke('createReminders', {
        withinDays: Number(withinDays) || 90,
        projectKey: projectKey || undefined,
      });
      if (response?.error) {
        setMessage({ appearance: 'error', text: response.error });
      } else {
        const created = response.created ? response.created.length : 0;
        const failed = response.failed ? response.failed.length : 0;
        setMessage({
          appearance: failed ? 'warning' : 'success',
          text: `${created} issue(s) created${failed ? `, ${failed} failed` : ''}.`,
        });
      }
    } catch (err) {
      setMessage({ appearance: 'error', text: String(err?.message ?? err) });
    } finally {
      setBusy(false);
    }
  }, [projectKey, withinDays]);

  const loadProjects = useCallback(async () => {
    setProjects({ loading: true });
    try {
      const response = await invoke('listProjects');
      setProjects(response?.error ? { error: response.error } : { list: response?.projects ?? [] });
    } catch (err) {
      setProjects({ error: String(err?.message ?? err) });
    }
  }, []);

  const useProject = useCallback(async (key) => {
    setProjectKey(key);
    try {
      const saved = await invoke('saveConfig', { projectKey: key });
      const savedKey = saved?.projectKey ?? key;
      setProjectKey(savedKey);
      setMessage({ appearance: 'success', text: `Project ${savedKey} saved.` });
    } catch (err) {
      setMessage({ appearance: 'error', text: String(err?.message ?? err) });
    }
  }, []);

  const checkModels = useCallback(async () => {
    setModels({ loading: true });
    try {
      const response = await Promise.race([
        invoke('debugModels'),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Model check timed out after 30s.')), 30000),
        ),
      ]);
      setModels(response?.error ? { error: response.error } : { list: response?.models ?? [] });
    } catch (err) {
      setModels({ error: String(err?.message ?? err) });
    }
  }, []);

  const obligations = data?.obligations ?? [];
  const dueSoon = useMemo(
    () =>
      obligations.filter(
        (item) =>
          item.daysUntilAction !== null &&
          item.daysUntilAction !== undefined &&
          item.daysUntilAction >= 0 &&
          item.daysUntilAction <= 90,
      ),
    [obligations],
  );

  if (!data) {
    return (
      <Stack space="space.150">
        <Heading size="medium">Obligation Radar</Heading>
        {loadError ? (
          <SectionMessage appearance="error" title="Could not load the dashboard">
            <Text>{loadError}</Text>
            <Box paddingBlockStart="space.100">
              <Button onClick={load}>Retry</Button>
            </Box>
          </SectionMessage>
        ) : (
          <Spinner size="medium" />
        )}
      </Stack>
    );
  }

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
          value={projectKey}
          onChange={(value) => setProjectKey(typeof value === 'string' ? value : value?.target?.value ?? '')}
          placeholder="LEGAL"
        />
        <Button onClick={saveProject}>Save</Button>
      </Inline>

      <Box paddingBlockStart="space.100">
        <Inline space="space.100" alignBlock="center">
          <Button onClick={loadProjects}>Load Jira projects</Button>
          {projects?.loading ? <Spinner size="small" /> : null}
        </Inline>
        {projects?.error ? (
          <SectionMessage appearance="error" title="Could not list Jira projects">
            <Text>{projects.error}</Text>
          </SectionMessage>
        ) : null}
        {projects?.list?.length ? (
          <Stack space="space.050">
            {projects.list.map((project) => (
              <Inline key={project.key} space="space.100" alignBlock="center">
                <Text weight="bold">{project.key}</Text>
                <Text>{project.name}</Text>
                {project.projectType ? (
                  <Text size="small">({project.projectType})</Text>
                ) : null}
                <Button onClick={() => useProject(project.key)}>Use</Button>
              </Inline>
            ))}
          </Stack>
        ) : projects?.list ? (
          <Text size="small">No Jira projects are visible to the app.</Text>
        ) : null}
      </Box>

      <Inline space="space.100" alignBlock="end">
        <Textfield
          label="Window (days)"
          value={withinDays}
          onChange={(value) => setWithinDays(typeof value === 'string' ? value : value?.target?.value ?? '')}
        />
        <Button appearance="primary" onClick={createReminders} isDisabled={busy || !projectKey}>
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
        {obligations.length} obligations across {data.pages ? data.pages.length : 0} pages
        {dueSoon.length ? ` · ${dueSoon.length} due within 90 days` : ''}
      </Heading>

      {obligations.length === 0 ? (
        <SectionMessage appearance="info" title="No pages extracted yet">
          <Text>Open a contract page and use “Extract obligations” in the page menu.</Text>
        </SectionMessage>
      ) : (
        obligations.map((item, index) => (
          <ObligationRow key={`${item.pageId}-${item.summary}-${index}`} item={item} />
        ))
      )}

      <Box paddingBlockStart="space.200">
        <Inline space="space.100" alignBlock="center">
          <Button onClick={checkModels}>Check available models</Button>
          {models?.loading ? <Spinner size="small" /> : null}
        </Inline>
        {models?.error ? (
          <SectionMessage appearance="error" title="Model check failed">
            <Text>{models.error}</Text>
          </SectionMessage>
        ) : null}
        {models?.list ? (
          <Text size="small">
            {models.list.length
              ? models.list
                  .map((m) => `${m.model ?? m.id ?? 'unknown'} (${m.status ?? '?'})`)
                  .join(', ')
              : 'No models returned.'}
          </Text>
        ) : null}
      </Box>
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

  if (mode === 'loading') return <Spinner size="medium" />;
  if (mode === 'page') return <PageExtraction pageId={pageId} />;
  return <Dashboard />;
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
