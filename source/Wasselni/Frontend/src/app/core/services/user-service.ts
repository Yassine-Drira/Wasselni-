import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  private apiUrl = 'http://localhost:3000'; // change if needed

  constructor(private http: HttpClient) {}

  /** 🔍 Search users by partial name */
  searchUsers(name: string): Observable<any[]> {
    let params = new HttpParams().set('name', name);

    return this.http.get<any[]>(`${this.apiUrl}/users/search`, { params });
  }
}
