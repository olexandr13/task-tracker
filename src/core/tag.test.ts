import { describe, expect, it } from 'vitest'
import {
  addTag,
  allTags,
  createTag,
  deleteTag,
  hasTag,
  InvalidTagError,
  isTagName,
  isTagSaved,
  matchTags,
  normalizeTag,
  recolorKeptTag,
  removeTag,
  renameKeptTag,
  renameTag,
  summarizeTags,
  tagColors,
  suggestTags,
  tagsInUse,
  typedTag,
  unsavedTags,
} from './tag'
import { completeTask, createTask, deleteTask } from './task'

/* The rules of tags. TAG ids refer to wiki/tags.md. */

const NOW = new Date('2026-09-15T10:00:00.000Z')

function tagged(...tags: string[]) {
  return tags.reduce((task, tag) => addTag(task, tag), createTask('pack', null, NOW))
}

describe('tag names', () => {
  it('are one word, holding none of \\ / " # : * ? < > | or commas (TAG-3)', () => {
    expect(isTagName('work')).toBe(true)
    expect(isTagName('дім')).toBe(true)
    expect(isTagName('q3-plan_2')).toBe(true)

    for (const name of ['', 'two words', 'a/b', 'a\\b', 'a"b', 'a#b', 'a:b', 'a*b', 'a?b', 'a<b', 'a>b', 'a|b', 'a,b']) {
      expect(isTagName(name)).toBe(false)
    }
  })

  it('are trimmed and lose the # they are typed with (TAG-3)', () => {
    expect(normalizeTag('  #work ')).toBe('work')
    expect(() => normalizeTag('#')).toThrow(InvalidTagError)
    expect(() => normalizeTag('two words')).toThrow(InvalidTagError)
  })
})

describe('addTag', () => {
  it('puts tags on a task in the order they were given, each once (TAG-1)', () => {
    const task = tagged('work', 'home', 'work')

    expect(task.tags).toEqual(['work', 'home'])
  })

  it('treats a tag in another case as the same tag (TAG-4)', () => {
    const task = tagged('work')

    expect(addTag(task, 'WORK')).toBe(task)
    expect(hasTag(task, 'Work')).toBe(true)
  })

  it('spells a known tag the way it is already spelled (TAG-4)', () => {
    expect(addTag(createTask('pack', null, NOW), 'work', ['Work']).tags).toEqual(['Work'])
  })

  it('changes nothing else about the task (TAG-5)', () => {
    const task = createTask('pack', null, NOW)

    expect(addTag(task, 'work')).toEqual({ ...task, tags: ['work'] })
    expect(task.tags).toEqual([])
  })

  it('refuses a name no tag can have', () => {
    expect(() => addTag(createTask('pack', null, NOW), 'two words')).toThrow(InvalidTagError)
  })
})

describe('removeTag', () => {
  it('takes a tag off whatever case it is named in, leaving the rest (TAG-2)', () => {
    expect(removeTag(tagged('work', 'home'), 'WORK').tags).toEqual(['home'])
  })

  it('leaves a task without the tag as it is', () => {
    const task = tagged('home')

    expect(removeTag(task, 'work')).toBe(task)
  })
})

describe('deleteTag', () => {
  it('takes the tag off every task carrying it, in any case and in the trash, keeping the tasks (TAG-22)', () => {
    const trashed = deleteTask(tagged('work'), NOW)
    const kept = deleteTag([tagged('Work', 'home'), trashed, tagged('home')], 'work')

    expect(kept.map((task) => task.tags)).toEqual([['home'], [], ['home']])
    expect(kept[1].deletedAt).toBe(trashed.deletedAt)
  })

  it('leaves a task without the tag as the very same task, so only the tagged ones are saved', () => {
    const untagged = tagged('home')

    expect(deleteTag([untagged], 'work')[0]).toBe(untagged)
  })
})

describe('renameTag', () => {
  it('renames the tag on every task carrying it, in any case and in the trash, where it stood (TAG-24)', () => {
    const trashed = deleteTask(tagged('work'), NOW)
    const renamed = renameTag([tagged('Work', 'home'), trashed, tagged('home')], 'work', 'office')

    expect(renamed.map((task) => task.tags)).toEqual([['office', 'home'], ['office'], ['home']])
    expect(renamed[1].deletedAt).toBe(trashed.deletedAt)
  })

  it('takes the name as typed, without a # in front, and refuses one a tag cannot have (TAG-3)', () => {
    expect(renameTag([tagged('work')], 'work', '#office')[0].tags).toEqual(['office'])
    expect(() => renameTag([tagged('work')], 'work', 'two words')).toThrow(InvalidTagError)
  })

  it('respells a tag when the new name is the old one in another case (TAG-4)', () => {
    expect(renameTag([tagged('work', 'home')], 'work', 'Work')[0].tags).toEqual(['Work', 'home'])
  })

  it('leaves a task carrying both names with the tag once, where the first stood', () => {
    expect(renameTag([tagged('work', 'home'), tagged('home', 'work')], 'work', 'Home').map((task) => task.tags)).toEqual([
      ['Home'],
      ['home'],
    ])
  })

  it('leaves a task without the tag as the very same task, so only the tagged ones are saved', () => {
    const untagged = tagged('home')

    expect(renameTag([untagged], 'work', 'office')[0]).toBe(untagged)
  })
})

describe('renameKeptTag', () => {
  it('keeps the record under the new name, without a # in front (TAG-24)', () => {
    const kept = createTag('work', NOW)
    const renamed = renameKeptTag(kept, '#office')

    expect(renamed).toEqual({ ...kept, name: 'office' })
    expect(kept.name).toBe('work')
  })

  it('hands back the very same record when the name is unchanged', () => {
    const kept = createTag('work', NOW)

    expect(renameKeptTag(kept, 'work')).toBe(kept)
  })
})

describe('tagsInUse', () => {
  it('is every tag the tasks carry, once each, alphabetically (TAG-6)', () => {
    expect(tagsInUse([tagged('work', 'home'), tagged('errands', 'work'), tagged()])).toEqual([
      'errands',
      'home',
      'work',
    ])
  })

  it('counts a tag written two ways as one', () => {
    expect(tagsInUse([tagged('Work'), tagged('work')])).toHaveLength(1)
  })
})

describe('kept tags', () => {
  it('are made from a tag name, # and all (TAG-3, TAG-23)', () => {
    const tag = createTag('#work', NOW)

    expect(tag.name).toBe('work')
    expect(tag.createdAt).toBe(NOW.toISOString())
    expect(() => createTag('two words', NOW)).toThrow(InvalidTagError)
  })

  it('are every tag there is, with those only tasks carry so far, once each (TAG-6)', () => {
    const saved = [createTag('home', NOW), createTag('Work', NOW)]

    expect(allTags(saved, [tagged('work', 'errands')])).toEqual(['errands', 'home', 'Work'])
    // Kept twice by two devices at once, it is still one tag.
    expect(allTags([...saved, createTag('work', NOW)], [])).toHaveLength(2)
  })

  it('stay when no task carries them any longer (TAG-6)', () => {
    expect(allTags([createTag('work', NOW)], [tagged()])).toEqual(['work'])
  })

  it('leave to be kept only the tags a task carries and no record has, in any case', () => {
    const saved = [createTag('Work', NOW)]

    expect(unsavedTags(saved, [tagged('work', 'home'), deleteTask(tagged('errands'), NOW)])).toEqual([
      'errands',
      'home',
    ])
    expect(isTagSaved(saved, 'WORK')).toBe(true)
    expect(isTagSaved(saved, 'home')).toBe(false)
  })
})

describe('summarizeTags', () => {
  it('counts the tasks still to do under each tag, in any case (TAG-19)', () => {
    const done = completeTask(tagged('work'), NOW)

    expect(summarizeTags(['home', 'work'], [tagged('Work', 'home'), tagged('work'), done], NOW)).toEqual([
      { name: 'home', open: 1 },
      { name: 'work', open: 2 },
    ])
  })

  it('keeps a tag whose tasks are all done, or that no task carries, with nothing open (TAG-19)', () => {
    expect(summarizeTags(['work', 'home'], [completeTask(tagged('work'), NOW)], NOW)).toEqual([
      { name: 'work', open: 0 },
      { name: 'home', open: 0 },
    ])
  })
})

describe('matchTags', () => {
  const tags = ['errands', 'homework', 'work', 'workout']

  it('puts the tag of that name first, then those starting with it, then the rest (TAG-10)', () => {
    expect(matchTags(tags, 'work')).toEqual(['work', 'workout', 'homework'])
  })

  it('ignores case, and matches every tag when nothing is typed', () => {
    expect(matchTags(tags, 'WO')).toEqual(['work', 'workout', 'homework'])
    expect(matchTags(tags, '')).toEqual(tags)
  })
})

describe('suggestTags', () => {
  it('leaves out the tags the task already carries (TAG-10)', () => {
    expect(suggestTags(['home', 'work'], '', ['work'])).toEqual([{ name: 'home', isNew: false }])
  })

  it('offers a new tag for a name no tag has yet, after the matches (TAG-11)', () => {
    expect(suggestTags(['workout'], 'work', [])).toEqual([
      { name: 'workout', isNew: false },
      { name: 'work', isNew: true },
    ])
  })

  it('offers no new tag for a known name, in any case, or for nothing typed', () => {
    expect(suggestTags(['work'], 'WORK', [])).toEqual([{ name: 'work', isNew: false }])
    expect(suggestTags([], 'work', ['Work'])).toEqual([])
    expect(suggestTags([], '', [])).toEqual([])
  })
})

describe('typedTag', () => {
  it('is the name typed after a # starting a word (TAG-8)', () => {
    expect(typedTag('#')).toBe('')
    expect(typedTag('call mom #fam')).toBe('fam')
    expect(typedTag('first line\n#wo')).toBe('wo')
  })

  it('is nothing once the word has ended, or for a # inside a word', () => {
    expect(typedTag('call mom #fam ')).toBeNull()
    expect(typedTag('#home, #')).toBe('')
    expect(typedTag('#home,')).toBeNull()
    expect(typedTag('learn C#')).toBeNull()
    expect(typedTag('no tag here')).toBeNull()
  })
})

describe('a tag\'s colour', () => {
  it('is none for a new tag (TAG-26)', () => {
    expect(createTag('work', NOW).color).toBe(null)
  })

  it('is given to the record and taken away again, leaving the rest of it (TAG-26)', () => {
    const work = createTag('work', NOW)
    const teal = recolorKeptTag(work, 'teal')

    expect(teal).toEqual({ ...work, color: 'teal' })
    expect(work.color).toBe(null)
    expect(recolorKeptTag(teal, 'teal')).toBe(teal)
    expect(recolorKeptTag(teal, null)).toEqual(work)
  })

  it('is found by name in any case, a tag with none left out (TAG-26)', () => {
    const colors = tagColors([recolorKeptTag(createTag('Work', NOW), 'teal'), createTag('home', NOW)])

    expect(colors.get('work')).toBe('teal')
    expect(colors.has('home')).toBe(false)
  })

  it('is the oldest coloured record\'s where one tag is kept twice (TAG-26)', () => {
    const older = recolorKeptTag(createTag('work', new Date('2026-09-01T00:00:00.000Z')), 'red')
    const newer = recolorKeptTag(createTag('WORK', NOW), 'blue')
    const plain = createTag('work', new Date('2026-08-01T00:00:00.000Z'))

    expect(tagColors([newer, plain, older]).get('work')).toBe('red')
  })
})
