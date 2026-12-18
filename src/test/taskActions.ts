import type { TaskActions } from '../app/taskActions'

const nothing = () => undefined

/** Every action a row takes, doing nothing: spread it and override the ones a test watches. */
export const NO_TASK_ACTIONS: TaskActions = {
  complete: nothing,
  uncomplete: nothing,
  rename: nothing,
  changeDescription: nothing,
  changeDay: nothing,
  changeTime: nothing,
  skip: () => 'skipped',
  unskip: nothing,
  changeRepeat: nothing,
  changeReward: nothing,
  changePriority: nothing,
  changeInactive: nothing,
  changeTimeGoal: nothing,
  logTime: nothing,
  removeTimeEntry: nothing,
  changeTimeEntry: nothing,
  changeList: nothing,
  changeGoal: nothing,
  addTag: nothing,
  removeTag: nothing,
  remove: nothing,
  duplicate: nothing,
  addSubtask: nothing,
  setSubtaskDone: nothing,
  setSubtaskOptional: nothing,
  renameSubtask: nothing,
  removeSubtask: nothing,
  moveSubtask: nothing,
  goTo: nothing,
}
