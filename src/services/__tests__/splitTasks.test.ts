import { splitTasksLocally } from '../splitTasks';

describe('splitTasksLocally', () => {
  it('returns empty array for blank input', () => {
    expect(splitTasksLocally('')).toEqual([]);
    expect(splitTasksLocally('   ')).toEqual([]);
  });

  it('keeps a single task intact', () => {
    expect(splitTasksLocally('Buy milk')).toEqual(['Buy milk']);
  });

  it('splits on "and"', () => {
    expect(splitTasksLocally('Buy provisions and call mom')).toEqual([
      'Buy provisions',
      'Call mom',
    ]);
  });

  it('splits on "then" / "and then"', () => {
    expect(splitTasksLocally('Email John then book a haircut')).toEqual([
      'Email John',
      'Book a haircut',
    ]);
    expect(splitTasksLocally('Pay rent and then water plants')).toEqual([
      'Pay rent',
      'Water plants',
    ]);
  });

  it('splits on commas with and, semicolons, and newlines', () => {
    expect(splitTasksLocally('Wash car, and walk the dog')).toEqual([
      'Wash car',
      'Walk the dog',
    ]);
    expect(splitTasksLocally('Task one; task two')).toEqual(['Task one', 'Task two']);
    expect(splitTasksLocally('First\nSecond')).toEqual(['First', 'Second']);
  });

  it('strips list markers', () => {
    expect(splitTasksLocally('1. Buy milk\n2. Call mom')).toEqual(['Buy milk', 'Call mom']);
  });
});
