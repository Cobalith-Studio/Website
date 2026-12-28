const forms = {
  card: { de:["Karte","Karten"], es:["tarjeta","tarjetas"], fr:["carte","cartes"], en:["card","cards"], ru:["карточка","карточки","карточек"], zh:["张卡片"] },
  entry: { de:["Eintrag","Einträge"], es:["apunte","apuntes"], fr:["entrée","entrées"], en:["entry","entries"], ru:["запись","записи","записей"], zh:["条记录"] },
  expense: { de:["Ausgabe","Ausgaben"], es:["gasto","gastos"], fr:["dépense","dépenses"], en:["expense","expenses"], ru:["расход","расхода","расходов"], zh:["笔支出"] },
  view: { de:["Seitenaufruf","Seitenaufrufe"], es:["página vista","páginas vistas"], fr:["page vue","pages vues"], en:["page view","page views"], ru:["просмотр","просмотра","просмотров"], zh:["次浏览"] },
  visitor: { de:["Besucher","Besucher"], es:["visitante","visitantes"], fr:["visiteur","visiteurs"], en:["visitor","visitors"], ru:["посетитель","посетителя","посетителей"], zh:["名访客"] },
  result: { de:["Ergebnis","Ergebnisse"], es:["resultado","resultados"], fr:["résultat","résultats"], en:["result","results"], ru:["результат","результата","результатов"], zh:["条结果"] }
};

export function plural(lang, key, number) {
  const values = forms[key][lang];
  const rule = new Intl.PluralRules(lang).select(number);
  if (rule === "one") return values[0];
  if (rule === "few") return values[1];
  return values.at(-1);
}
