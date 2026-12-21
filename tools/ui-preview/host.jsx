// Draws a UI Kit component tree (the forgeDoc a screen sends to the host, saved by render.mjs) with the Atlaskit
// components UI Kit is built on. An approximation of Jira's renderer: the real host adds its own frame and fonts.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Box, Stack, Inline, Text, xcss } from '@atlaskit/primitives';
import Heading from '@atlaskit/heading';
import Button, { ButtonGroup } from '@atlaskit/button';
import { Checkbox } from '@atlaskit/checkbox';
import { Code } from '@atlaskit/code';
import { Label, HelperMessage } from '@atlaskit/form';
import Link from '@atlaskit/link';
import Lozenge from '@atlaskit/lozenge';
import Modal, { ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition } from '@atlaskit/modal-dialog';
import SectionMessage from '@atlaskit/section-message';
import Select from '@atlaskit/select';
import Spinner from '@atlaskit/spinner';
import TextArea from '@atlaskit/textarea';
import Textfield from '@atlaskit/textfield';
import Tooltip from '@atlaskit/tooltip';
import light from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-light.js';
import spacing from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-spacing.js';
import typography from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-typography.js';
import shape from '@atlaskit/tokens/dist/esm/artifacts/themes/atlassian-shape.js';

const style = document.createElement('style');
style.textContent = [light, spacing, typography, shape].join('\n') + `
  body { margin: 0; font: var(--ds-font-body); color: var(--ds-text); background: var(--ds-surface); }
`;
document.head.appendChild(style);

const noop = () => {};
const pick = (p, keys) => Object.fromEntries(keys.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
const xs = (v) => (v ? xcss(typeof v === 'string' ? JSON.parse(v) : v) : undefined);
function textOf(node) {
  if (!node) return '';
  if (node.type === 'String') return node.props.text;
  return (node.children || []).map(textOf).join('');
}

function draw(node, key) {
  if (!node) return null;
  if (node.type === 'String') return node.props.text;
  const p = node.props || {};
  const kids = (node.children || []).map((c, i) => draw(c, i));
  switch (node.type) {
    case 'Root': return <React.Fragment key={key}>{kids}</React.Fragment>;
    case 'Box': return <Box key={key} xcss={xs(p.xcss)} {...pick(p, ['padding', 'backgroundColor'])}>{kids}</Box>;
    case 'Stack': return <Stack key={key} {...pick(p, ['space', 'alignInline', 'alignBlock', 'grow', 'spread'])}>{kids}</Stack>;
    case 'Inline': return <Inline key={key} {...pick(p, ['space', 'alignBlock', 'alignInline', 'spread', 'shouldWrap', 'rowSpace', 'separator', 'grow'])}>{kids}</Inline>;
    case 'Text': return <Text key={key} {...pick(p, ['size', 'color', 'weight', 'align', 'maxLines', 'as'])}>{kids}</Text>;
    case 'Strong': return <strong key={key}>{kids}</strong>;
    case 'Em': return <em key={key}>{kids}</em>;
    case 'Heading': return <Heading key={key} size={p.size || 'medium'} as={p.as}>{kids}</Heading>;
    case 'Button': return <Button key={key} {...pick(p, ['appearance', 'spacing', 'isDisabled', 'isSelected', 'shouldFitContainer'])} onClick={noop}>{kids}</Button>;
    case 'ButtonGroup': return <ButtonGroup key={key}>{kids}</ButtonGroup>;
    case 'Checkbox': return <Checkbox key={key} label={p.label} isChecked={Boolean(p.isChecked)} isDisabled={p.isDisabled} onChange={noop} />;
    case 'Code': return <Code key={key}>{textOf(node)}</Code>;
    case 'Lozenge': return <Lozenge key={key} {...pick(p, ['appearance', 'isBold', 'maxWidth'])}>{kids}</Lozenge>;
    case 'SectionMessage': return <SectionMessage key={key} {...pick(p, ['appearance', 'title'])}>{kids}</SectionMessage>;
    case 'Spinner': return <Spinner key={key} size={p.size} />;
    case 'Textfield': return <Textfield key={key} {...pick(p, ['isCompact', 'placeholder', 'width', 'isDisabled', 'type'])} value={p.value ?? ''} onChange={noop} />;
    case 'TextArea': return <TextArea key={key} {...pick(p, ['placeholder', 'isDisabled', 'resize', 'minimumRows', 'maxHeight'])} value={p.value ?? ''} onChange={noop} />;
    case 'Select': return <Select key={key} inputId={p.inputId} placeholder={p.placeholder} options={p.options || []} value={p.value || null} onChange={noop} />;
    case 'Label': return <Label key={key} htmlFor={p.labelFor}>{kids}</Label>;
    case 'HelperMessage': return <HelperMessage key={key}>{kids}</HelperMessage>;
    case 'Tooltip': return <Tooltip key={key} content={p.content} position={p.position}>{(tp) => <span {...tp}>{kids}</span>}</Tooltip>;
    case 'Link': return <Link key={key} href={p.href || '#'} target={p.openNewTab ? '_blank' : undefined}>{kids}</Link>;
    case 'ModalTransition': return <ModalTransition key={key}>{kids}</ModalTransition>;
    case 'Modal': return <Modal key={key} width={p.width} onClose={noop}>{kids}</Modal>;
    case 'ModalHeader': return <ModalHeader key={key}>{kids}</ModalHeader>;
    case 'ModalTitle': return <ModalTitle key={key}>{kids}</ModalTitle>;
    case 'ModalBody': return <ModalBody key={key}>{kids}</ModalBody>;
    case 'ModalFooter': return <ModalFooter key={key}>{kids}</ModalFooter>;
    default:
      return <span key={key} style={{ outline: '2px dashed red' }} title={`unmapped ${node.type}`}>{`[${node.type}] ${textOf(node)}`}</span>;
  }
}

createRoot(document.getElementById('root')).render(<>{draw(window.__DOC__, 'root')}</>);
