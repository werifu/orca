import { expect, it } from 'vitest'
import {
  clearFailedOpenedDirectoryLink,
  fileExplorerEntriesToTreeNodes,
  keepOpenedDirectoryLinks,
  markOpenedPathAsDirectory
} from './file-explorer-directory-listing'
import type { FileExplorerOperationOwner } from './file-explorer-types'

it('places an opened link with folders across refreshes and returns it to files on failure', () => {
  const operationOwner: FileExplorerOperationOwner = { kind: 'ssh', connectionId: 'linux' }
  const children = fileExplorerEntriesToTreeNodes(
    [
      { name: 'docs', isDirectory: true, isSymlink: false },
      { name: 'artifacts', isDirectory: false, isSymlink: true },
      { name: 'data', isDirectory: false, isSymlink: true }
    ],
    '/repo',
    -1,
    '/repo',
    operationOwner
  )
  const opened = markOpenedPathAsDirectory(
    { '/repo': { children, operationOwner }, '/repo/data': { children: [], operationOwner } },
    '/repo/data'
  )
  expect(opened['/repo'].children.map((row) => row.name)).toEqual(['data', 'docs', 'artifacts'])

  const refreshed = keepOpenedDirectoryLinks(opened['/repo'].children, children, opened)
  expect(refreshed.map((row) => row.name)).toEqual(['data', 'docs', 'artifacts'])
  const failed = clearFailedOpenedDirectoryLink(
    { '/repo': { children: refreshed, operationOwner } },
    '/repo/data'
  )
  expect(failed['/repo'].children.map((row) => row.name)).toEqual(['docs', 'artifacts', 'data'])
})
