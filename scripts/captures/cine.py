# Runs the Cinema CEFI voting app for the screenshots, from the throwaway copy cine.sh makes.
# Google sign-in and Trello cannot be reached from here, so: the board is read from the copy's
# trello.json, sample votes fill this week and the three before it, and every visitor is signed in
# as a sample user who has not voted yet. The vote is open every day: the app's Wednesday check
# tests the function itself instead of calling it, which always paused the vote.
# usage (from the copy): python cine.py <port>
import json
import os
import sqlite3
import sys

sys.path.insert(0, os.getcwd())
import flask_app as cine  # noqa: E402
from flask import session  # noqa: E402

board = json.load(open('trello.json', encoding='utf-8'))
cine.getJsonTrello = lambda: board
cine.isWendsday = False
cine.weekoff = lambda: False

films = {card['name']: card['id'] for card in board['cards']}
WEEK = "strftime('%W', date('now', '-3 hours', 'weekday 3'))"
# Votes per film, this week first; each voter casts up to three, one per film, as the rules allow.
# A week's winner is screened and never runs again; its second and third run the week after.
TALLIES = [
    {'Matrix 4: Resurrecciones (2021)': 19, 'Sonic 2 (2022)': 14, 'Samaritan (2022)': 12, 'Rubikon (2022)': 9, 'Autómata (2014)': 7, 'Vacaciones (2015)': 4},
    {'Moonfall (2022)': 16, 'Samaritan (2022)': 13, 'Sonic 2 (2022)': 11, 'Autómata (2014)': 8, 'Vacaciones (2015)': 6, 'Rubikon (2022)': 5},
    {'Pánico y Locura en las Vegas (1998)': 12, 'Moonfall (2022)': 10, 'Samaritan (2022)': 9, 'Autómata (2014)': 6, 'Vacaciones (2015)': 5, 'Rubikon (2022)': 3},
    {'Hackers (1995)': 9, 'Pánico y Locura en las Vegas (1998)': 8, 'Moonfall (2022)': 7, 'Vacaciones (2015)': 4, 'Rubikon (2022)': 3, 'Samaritan (2022)': 2}
]

database = sqlite3.connect('votacion.db')
for weeks_ago, tally in enumerate(TALLIES):
    ballots = {}
    voter = 0
    for name, count in tally.items():
        for _ in range(count):
            while len(ballots.get(voter, ())) >= 3 or name in ballots.get(voter, ()):
                voter += 1
            ballots.setdefault(voter, set()).add(name)
            database.execute(f'INSERT INTO users_votes (week_number, google_id, vote) VALUES ({WEEK} - ?, ?, ?)',
                             (weeks_ago, 1000 + voter, films[name]))
            voter = (voter + 1) % 40
database.commit()


@cine.app.before_request
def sign_in():
    session['google_id'] = 1


cine.app.run(host='127.0.0.1', port=int(sys.argv[1]))
