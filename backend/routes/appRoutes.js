import express from 'express';
import { db } from '../../database/todo-app/src/prisma/db.ts';
import fieldVerification from '../middleware/fieldVerification.js';

import { inputCheckStrings } from '../middleware/fieldVerification.js';
import {  allowedEntries  } from '../middleware/fieldVerification.js';

const router = express.Router();
let subjectCombinationPresets = {primary: {
  name: "Primary School", 
  subjects: [
    "English", 
    "Math", 
    "Science", 
    "Mother Tongue", 
    "Higher Mother Tongue"], 
  defaultChecked: [
    "English", 
    "Math", 
    "Science", 
    "Mother Tongue"
  ]}, 

  lowerSecondary: {
    name: "Lower Secondary", 
    subjects: [
      'English',
      'Math',
      'Science',
      'Mother Tongue',
      'Higher Mother Tongue',
      'Geography',
      'History',
      'Literature',
      'Art',
      'Design & Technology',
      'Food & Consumer Education',
      'Music',
      'Physical Education',
      'CCE'
    ],
    defaultChecked: [
      'English',
      'Math',
      'Science',
      'Mother Tongue',
      'Geography',
      'History',
      'Literature',
    ]},
  
    upperSecondary: {
      name: "Upper Secondary",
      subjects: [
        'English',
        'Math',
        'Additional Math',
        'Mother Tongue',
        'Higher Mother Tongue',
        'Physics',
        'Chemistry',
        'Biology',
        'Combined Science',
        'Social Studies',
        'Geography',
        'History',
        'Literature',
        'Principles of Accounts',
        'Computing',
        'Art',
        'Design & Technology',
        'Nutrition & Food Science'
      ],
      defaultChecked: [
        'English',
        'Math',
        'Additional Math',
        'Mother Tongue',
        'Physics',
        'Chemistry',
        'Social Studies'
      ]}
  };

function formatTask(row) {
  return {
    id: row.id,
    name: row.name,
    subject: row.subject,
    status: row.status,
    doDate: row.doDate,
    dueDate: row.dueDate,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

router.get('/todos', async (req, res) => {
  try {
    const tasks = await db.orm.public.Task
      .where({ userId: req.userId, deleted: false })
      .select(
        'id',
        'name',
        'subject',
        'status',
        'doDate',
        'dueDate',
        'notes',
        'createdAt',
        'updatedAt',
      ).all();
    return res.status(200).json({ tasks: tasks.map(formatTask) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

router.post('/todos', async (req, res) => {
  try {
    const incomingTask = req.body.task;
    const verified = fieldVerification(incomingTask);
    if (!verified.valid) {
      return res.status(400).json({ error: verified.error });
    }

    const { name, subject, status, doDate, dueDate, notes } = incomingTask;
    const rawTask = await db.orm.public.Task.create({
      name,
      subject,
      status,
      doDate,
      dueDate,
      notes,
      userId: req.userId,
    });

    const task = formatTask(rawTask);
    return res.status(201).json({ task });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.patch('/todos', async (req, res) => {
  try {
    const task = req.body.task
    if (!task) {return res.status(400).json({ message: 'No task provided' })}

    const taskIsValid = fieldVerification(task).valid ? true : false;
    console.log(taskIsValid);
    if (!taskIsValid) {return res.status(400).json({ message: 'Task invalid' })}

    const taskId = task.id
    if (!taskId) {return res.status(400).json({ message: 'No task provided' })}

    const updatedTask = await db.orm.public.Task
    .where({ id: taskId, userId: req.userId, deleted: false })
    .updateFirst({
      name: task.name,
      subject: task.subject,
      status: task.status,
      doDate: task.doDate,
      dueDate: task.dueDate,
      notes: task.notes,
    });

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json({
      task: {
        id: updatedTask.id,
        name: updatedTask.name,
        subject: updatedTask.subject,
        status: updatedTask.status,
        doDate: updatedTask.doDate,
        dueDate: updatedTask.dueDate,
        notes: updatedTask.notes,
        createdAt: updatedTask.createdAt,
        updatedAt: updatedTask.updatedAt,
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
})

router.delete('/todos', async (req, res) => {
  try {
    const taskId = req.body.task.id
    if (!taskId) return res.status(404).json({ error: 'Task not found' })
    const deleted = await db.orm.public.Task.where({ id: taskId, userId: req.userId, deleted: false }).updateFirst({deleted: true, deletedAt: new Date()})
    if (!deleted) {return res.status(404).json({ error: 'Task not found' })}
    return res.status(200).json({ message: 'Deleted' })
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
})

router.get('/profile', async (req, res) => {
  try {
    const profile = await db.orm.public.User
      .where({ id: req.userId, deleted: false })
      .select(
        'id',
        'username',
        'userPicture',
        'theme',
        'coins',
        'lastPage',
        'guestSecret',
        'subjects',
        'subjectPreset',
        'statuses'
      )
      .first();
      
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    return res.status(200).json({appData: profile });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.patch('/profile', async (req, res) => {
  try {
    const userId = req.userId;
    const body = req.body

    if (!body || !body.settings) return res.status(400).json({  error: "Invalid Format"  }); 
    const theme = body.settings.theme;
    const lastPage = body.settings.lastPage;
    const statuses = body.settings.statuses;
    const subjects = body.settings.subjects;
    const subjectPreset = body.settings.subjectPreset;

    if (!statuses || !subjects) return res.status(400).json({  error: "Missing fields"  })

    // Validation checks
    if (typeof theme !== 'number' || typeof lastPage !== 'number') return res.status(400).json({  error: "Invalid fields"  });
    if (!Object.hasOwn(subjectCombinationPresets, subjectPreset)) return res.status(400).json({  error: "Invalid fields"  });
    for (let i = 0; i < statuses.length; i++) {
      const option = statuses[i]
      const valid = inputCheckStrings(option, allowedEntries.status.required, allowedEntries.status.maxLength);
      if (!valid) return res.status(400).json({  error: "Invalid fields"  })
    }
    for (let i = 0; i < subjects.length; i++) {
      const option = subjects[i]
      const valid = inputCheckStrings(option, allowedEntries.subject.required, allowedEntries.subject.maxLength);
      if (!valid) return res.status(400).json({  error: "Invalid fields"  })
    }

    const updated = await db.orm.public.User.where({  id: userId, deleted: false  }).updateFirst({
      theme,
      lastPage,
      statuses,
      subjects,
      subjectPreset
    })

    if (!updated) return res.status(404).json({ error: "User not found" });

    const updatedDestructured = {
      id: updated.id,
      username: updated.username,
      userPicture: updated.userPicture,
      theme: updated.theme,
      coins: updated.coins,
      lastPage: updated.lastPage,
      subjects: updated.subjects,
      subjectPreset: updated.subjectPreset,
      statuses: updated.statuses,
      guestSecret: updated.guestSecret
    }

    res.status(200).json({appData: updatedDestructured})
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });  
  }
})

export default router;