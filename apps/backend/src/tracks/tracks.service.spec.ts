import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Billing, TrackPerson, TrackRecord } from './track';
import { TracksRepository } from './tracks.repository';
import { TracksService } from './tracks.service';

const john: TrackPerson = { id: 3, name: 'John Lennon' };
const paul: TrackPerson = { id: 2, name: 'Paul McCartney' };
const lennon: TrackPerson = { id: 1, name: 'Lennon-McCartney' };
const martin: TrackPerson = { id: 4, name: 'George Martin' };
const emerick: TrackPerson = { id: 6, name: 'Geoff Emerick' };
const knowles: TrackPerson = { id: 7, name: 'Bernard Knowles' };
const yoko: TrackPerson = { id: 8, name: 'Yoko Ono' };
const freeman: TrackPerson = { id: 5, name: 'Robert Freeman' };

function credit(person: TrackPerson, role: string, billing: Billing) {
  return { person, role, billing };
}

function record(source = '-'): TrackRecord {
  return {
    id: 10,
    title: 'Love Me Do',
    artist: 'The Beatles',
    disc: 1,
    side: 'A',
    number: 1,
    remarks: '備考 / そのまま',
    source,
    originals: [{ name: 'Carl Perkins' }, { name: 'traditional' }],
    credits: [
      credit(john, 'vocals', 'primary'),
      credit(paul, 'bass', 'primary'),
      credit(john, 'harmonica', 'primary'),
      credit(paul, 'vocal', 'primary'),
      credit(john, 'vocal', 'secondary'),
      credit(lennon, 'songwriter', 'primary'),
      credit(martin, 'producer', 'primary'),
      credit(emerick, 'engineer', 'secondary'),
      credit(knowles, 'film director', 'primary'),
      credit(yoko, 'mv director', 'primary'),
      credit(john, 'lead vocals', 'primary'),
    ],
    release: {
      catalogCode: 'BE-S-01',
      title: 'Love Me Do',
      format: 'Single',
      releaseDate: new Date('1962-10-05T00:00:00.000Z'),
      label: 'Parlophone',
      country: 'UK',
      category: 'Beatles',
      icon: 'BE',
      path: 'beatles',
      artwork: [
        { person: freeman, role: 'photography' },
        { person: freeman, role: 'design' },
        { person: martin, role: 'sleeve notes' },
      ],
    },
  };
}

describe('TracksService', () => {
  let service: TracksService;
  let findById: jest.Mock;

  beforeEach(async () => {
    findById = jest.fn();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksService,
        { provide: TracksRepository, useValue: { findById } },
      ],
    }).compile();
    service = module.get(TracksService);
  });

  it('splits credits by role and keeps seed order inside each list', async () => {
    findById.mockResolvedValue(record());

    const detail = await service.getTrack(10);

    expect(detail.performers).toEqual([
      { person: john, roles: ['vocals', 'harmonica', 'lead vocals'] },
      { person: paul, roles: ['bass'] },
    ]);
    expect(detail.vocals).toEqual([
      { person: paul, billing: 'primary' },
      { person: john, billing: 'secondary' },
    ]);
    expect(detail.songwriters).toEqual([
      { person: lennon, billing: 'primary' },
    ]);
    expect(detail.producers).toEqual([{ person: martin, billing: 'primary' }]);
    expect(detail.engineers).toEqual([
      { person: emerick, billing: 'secondary' },
    ]);
    expect(detail.filmDirectors).toEqual([
      { person: knowles, billing: 'primary' },
    ]);
    expect(detail.mvDirectors).toEqual([{ person: yoko, billing: 'primary' }]);
    expect(detail.artwork).toEqual([
      { person: freeman, roles: ['photography', 'design'] },
      { person: martin, roles: ['sleeve notes'] },
    ]);
    expect(detail.originals).toEqual([
      { name: 'Carl Perkins' },
      { name: 'traditional' },
    ]);
    expect(detail.remarks).toBe('備考 / そのまま');
    expect(detail.source).toBeNull();
    expect(detail.release).toEqual({
      catalogCode: 'BE-S-01',
      title: 'Love Me Do',
      format: 'Single',
      releaseDate: '1962-10-05',
      year: 1962,
      label: 'Parlophone',
      country: 'UK',
      category: 'Beatles',
      icon: 'BE',
      path: 'beatles',
    });
  });

  it.each(['-', '–', '', '  '])(
    'turns a blank source %p into null',
    async (source) => {
      findById.mockResolvedValue(record(source));
      const detail = await service.getTrack(10);
      expect(detail.source).toBeNull();
    },
  );

  it('returns a real source string unchanged', async () => {
    findById.mockResolvedValue(
      record('https://en.wikipedia.org/wiki/My_Bonnie'),
    );
    const detail = await service.getTrack(10);
    expect(detail.source).toBe('https://en.wikipedia.org/wiki/My_Bonnie');
  });

  it('throws 404 when the track is missing', async () => {
    findById.mockResolvedValue(null);
    await expect(service.getTrack(999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
